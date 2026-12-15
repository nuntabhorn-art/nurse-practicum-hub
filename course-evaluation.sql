-- Course evaluation and private student feedback
-- Prerequisite: run supabase-schema.sql first. This migration uses its profiles table
-- and protects complaint records with Supabase Auth + row-level security.

begin;

create or replace function public.is_course_feedback_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid()
      and p.role = 'admin'
      and p.is_active = true
  );
$$;

-- Promote the current application owner if they already have a Supabase profile.
-- Disable only the existing role-protection trigger for this single controlled update.
alter table public.profiles disable trigger protect_profile_fields;
update public.profiles
set role = 'admin'
where lower(email) = 'nuntabhorn@bcnchainat.ac.th';
alter table public.profiles enable trigger protect_profile_fields;

-- The base schema creates profiles from Supabase Auth. Assign admin to the single
-- owner account at profile creation; all other new users remain students.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    case when lower(new.email) = 'nuntabhorn@bcnchainat.ac.th'
      then 'admin'::public.app_role else 'student'::public.app_role end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create table if not exists public.course_feedback_courses (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(trim(title)) between 3 and 180),
  program text not null check (length(trim(program)) between 3 and 180),
  year_levels smallint[] not null check (
    cardinality(year_levels) between 1 and 4
    and year_levels <@ array[1,2,3,4]::smallint[]
  ),
  is_active boolean not null default true,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists course_feedback_courses_active_title_idx
  on public.course_feedback_courses (lower(title), lower(program))
  where is_active = true;

create or replace function public.course_feedback_ratings_valid(value jsonb)
returns boolean
language sql
immutable
as $
  select value is not null
    and jsonb_typeof(value) = 'object'
    and value ?& array['teaching','respect','learning','fairness','safety']
    and (select count(*) from jsonb_object_keys(value)) = 5
    and not exists (
      select 1 from jsonb_each_text(value) as item(key, score)
      where item.score !~ '^[1-5]
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.course_feedback_courses(id) on delete restrict,
  year_level smallint not null check (year_level between 1 and 4),
  term text not null check (length(trim(term)) between 1 and 40),
  response_type text not null check (response_type in ('evaluation','complaint')),
  is_anonymous boolean not null default true,
  ratings jsonb,
  comment text not null check (length(trim(comment)) <= 5000),
  incident_category text,
  impact_level text check (impact_level is null or impact_level in ('ทั่วไป','ต้องการให้ติดต่อกลับ','กระทบความปลอดภัย')),
  reporter_auth_uid uuid references public.profiles(id) on delete set null,
  reporter_email text,
  status text not null default 'new' check (status in ('new','reviewing','resolved')),
  staff_note text not null default '' check (length(staff_note) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (
    (response_type = 'evaluation' and public.course_feedback_ratings_valid(ratings)
      and incident_category is null)
    or
    (response_type = 'complaint' and length(trim(comment)) >= 10
      and incident_category is not null and impact_level is not null and ratings is null)
  ),
  check (
    (is_anonymous and reporter_auth_uid is null and reporter_email is null)
    or
    (not is_anonymous and reporter_auth_uid is not null and reporter_email is not null)
  )
);

create index if not exists course_feedback_submissions_created_idx
  on public.course_feedback_submissions (created_at desc);
create index if not exists course_feedback_submissions_course_idx
  on public.course_feedback_submissions (course_id, year_level, created_at desc);

alter table public.course_feedback_courses enable row level security;
alter table public.course_feedback_submissions enable row level security;

drop policy if exists "feedback courses: active read" on public.course_feedback_courses;
create policy "feedback courses: active read"
  on public.course_feedback_courses for select to authenticated
  using (is_active or public.is_course_feedback_admin());

drop policy if exists "feedback courses: admin insert" on public.course_feedback_courses;
create policy "feedback courses: admin insert"
  on public.course_feedback_courses for insert to authenticated
  with check (public.is_course_feedback_admin() and created_by = auth.uid());

drop policy if exists "feedback courses: admin update" on public.course_feedback_courses;
create policy "feedback courses: admin update"
  on public.course_feedback_courses for update to authenticated
  using (public.is_course_feedback_admin())
  with check (public.is_course_feedback_admin());

drop policy if exists "feedback submissions: admin read" on public.course_feedback_submissions;
create policy "feedback submissions: admin read"
  on public.course_feedback_submissions for select to authenticated
  using (public.is_course_feedback_admin());

drop policy if exists "feedback submissions: college insert" on public.course_feedback_submissions;
create policy "feedback submissions: college insert"
  on public.course_feedback_submissions for insert to authenticated
  with check (
    lower(coalesce(auth.jwt()->>'email','')) like '%@bcnchainat.ac.th'
    and exists (
      select 1 from public.course_feedback_courses c
      where c.id = course_id and c.is_active and year_level = any(c.year_levels)
    )
    and (
      (is_anonymous and reporter_auth_uid is null and reporter_email is null)
      or (not is_anonymous and reporter_auth_uid = auth.uid()
          and lower(reporter_email) = lower(auth.jwt()->>'email'))
    )
  );

drop policy if exists "feedback submissions: admin update" on public.course_feedback_submissions;
create policy "feedback submissions: admin update"
  on public.course_feedback_submissions for update to authenticated
  using (public.is_course_feedback_admin())
  with check (public.is_course_feedback_admin());

revoke all on public.course_feedback_courses from anon;
revoke all on public.course_feedback_submissions from anon;
grant select, insert, update on public.course_feedback_courses to authenticated;
grant select, insert, update on public.course_feedback_submissions to authenticated;
revoke delete on public.course_feedback_courses from authenticated;
revoke delete on public.course_feedback_submissions from authenticated;

-- Set reporter identity only from the verified Supabase session. The client cannot
-- choose or overwrite these fields; anonymous rows retain no user identifier.
create or replace function public.set_feedback_reporter()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  if new.is_anonymous then
    new.reporter_auth_uid := null;
    new.reporter_email := null;
  else
    new.reporter_auth_uid := auth.uid();
    new.reporter_email := lower(auth.jwt()->>'email');
    if new.reporter_auth_uid is null or new.reporter_email is null then
      raise exception 'ต้องเข้าสู่ระบบก่อนส่งข้อมูลแบบปกปิดตัวตน';
    end if;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists set_feedback_reporter on public.course_feedback_submissions;
create trigger set_feedback_reporter
  before insert on public.course_feedback_submissions
  for each row execute function public.set_feedback_reporter();

create or replace function public.set_course_feedback_updated_at()
returns trigger
language plpgsql
as $feedback$
begin
  new.updated_at := now();
  return new;
end;
$feedback$;

drop trigger if exists update_feedback_course_timestamp on public.course_feedback_courses;
create trigger update_feedback_course_timestamp
  before update on public.course_feedback_courses
  for each row execute function public.set_course_feedback_updated_at();

drop trigger if exists update_feedback_submission_timestamp on public.course_feedback_submissions;
create trigger update_feedback_submission_timestamp
  before update on public.course_feedback_submissions
  for each row execute function public.set_course_feedback_updated_at();

insert into public.course_feedback_courses (title, program, year_levels)
values ('ปฏิบัติการบริหารและการจัดการคุณภาพทางการพยาบาล', 'พยาบาลศาสตรบัณฑิต', array[4]::smallint[])
on conflict do nothing;

commit;

    );
$;

create table if not exists public.course_feedback_submissions (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.course_feedback_courses(id) on delete restrict,
  year_level smallint not null check (year_level between 1 and 4),
  term text not null check (length(trim(term)) between 1 and 40),
  response_type text not null check (response_type in ('evaluation','complaint')),
  is_anonymous boolean not null default true,
  ratings jsonb,
  comment text not null check (length(trim(comment)) <= 5000),
  incident_category text,
  impact_level text check (impact_level is null or impact_level in ('ทั่วไป','ต้องการให้ติดต่อกลับ','กระทบความปลอดภัย')),
  reporter_auth_uid uuid references public.profiles(id) on delete set null,
  reporter_email text,
  status text not null default 'new' check (status in ('new','reviewing','resolved')),
  staff_note text not null default '' check (length(staff_note) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (
    (response_type = 'evaluation' and ratings is not null and jsonb_typeof(ratings) = 'object'
      and incident_category is null)
    or
    (response_type = 'complaint' and length(trim(comment)) >= 10
      and incident_category is not null and impact_level is not null and ratings is null)
  ),
  check (
    (is_anonymous and reporter_auth_uid is null and reporter_email is null)
    or
    (not is_anonymous and reporter_auth_uid is not null and reporter_email is not null)
  )
);

create index if not exists course_feedback_submissions_created_idx
  on public.course_feedback_submissions (created_at desc);
create index if not exists course_feedback_submissions_course_idx
  on public.course_feedback_submissions (course_id, year_level, created_at desc);

alter table public.course_feedback_courses enable row level security;
alter table public.course_feedback_submissions enable row level security;

drop policy if exists "feedback courses: active read" on public.course_feedback_courses;
create policy "feedback courses: active read"
  on public.course_feedback_courses for select to authenticated
  using (is_active or public.is_course_feedback_admin());

drop policy if exists "feedback courses: admin insert" on public.course_feedback_courses;
create policy "feedback courses: admin insert"
  on public.course_feedback_courses for insert to authenticated
  with check (public.is_course_feedback_admin() and created_by = auth.uid());

drop policy if exists "feedback courses: admin update" on public.course_feedback_courses;
create policy "feedback courses: admin update"
  on public.course_feedback_courses for update to authenticated
  using (public.is_course_feedback_admin())
  with check (public.is_course_feedback_admin());

drop policy if exists "feedback submissions: admin read" on public.course_feedback_submissions;
create policy "feedback submissions: admin read"
  on public.course_feedback_submissions for select to authenticated
  using (public.is_course_feedback_admin());

drop policy if exists "feedback submissions: college insert" on public.course_feedback_submissions;
create policy "feedback submissions: college insert"
  on public.course_feedback_submissions for insert to authenticated
  with check (
    lower(coalesce(auth.jwt()->>'email','')) like '%@bcnchainat.ac.th'
    and exists (
      select 1 from public.course_feedback_courses c
      where c.id = course_id and c.is_active and year_level = any(c.year_levels)
    )
    and (
      (is_anonymous and reporter_auth_uid is null and reporter_email is null)
      or (not is_anonymous and reporter_auth_uid = auth.uid()
          and lower(reporter_email) = lower(auth.jwt()->>'email'))
    )
  );

drop policy if exists "feedback submissions: admin update" on public.course_feedback_submissions;
create policy "feedback submissions: admin update"
  on public.course_feedback_submissions for update to authenticated
  using (public.is_course_feedback_admin())
  with check (public.is_course_feedback_admin());

revoke all on public.course_feedback_courses from anon;
revoke all on public.course_feedback_submissions from anon;
grant select, insert, update on public.course_feedback_courses to authenticated;
grant select, insert, update on public.course_feedback_submissions to authenticated;
revoke delete on public.course_feedback_courses from authenticated;
revoke delete on public.course_feedback_submissions from authenticated;

-- Set reporter identity only from the verified Supabase session. The client cannot
-- choose or overwrite these fields; anonymous rows retain no user identifier.
create or replace function public.set_feedback_reporter()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  if new.is_anonymous then
    new.reporter_auth_uid := null;
    new.reporter_email := null;
  else
    new.reporter_auth_uid := auth.uid();
    new.reporter_email := lower(auth.jwt()->>'email');
    if new.reporter_auth_uid is null or new.reporter_email is null then
      raise exception 'ต้องเข้าสู่ระบบก่อนส่งข้อมูลแบบปกปิดตัวตน';
    end if;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists set_feedback_reporter on public.course_feedback_submissions;
create trigger set_feedback_reporter
  before insert on public.course_feedback_submissions
  for each row execute function public.set_feedback_reporter();

drop trigger if exists update_feedback_course_timestamp on public.course_feedback_courses;
create trigger update_feedback_course_timestamp
  before update on public.course_feedback_courses
  for each row execute function public.set_course_feedback_updated_at();

drop trigger if exists update_feedback_submission_timestamp on public.course_feedback_submissions;
create trigger update_feedback_submission_timestamp
  before update on public.course_feedback_submissions
  for each row execute function public.set_course_feedback_updated_at();

insert into public.course_feedback_courses (title, program, year_levels)
values ('ปฏิบัติการบริหารและการจัดการคุณภาพทางการพยาบาล', 'พยาบาลศาสตรบัณฑิต', array[4]::smallint[])
on conflict do nothing;

commit;
