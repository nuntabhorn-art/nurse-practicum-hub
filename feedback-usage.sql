begin;

-- Daily verified sign-ins. No session IDs, IPs, submission IDs or timestamps of individual events.
create table if not exists public.feedback_login_days (
  login_day date not null,
  email text not null,
  sign_ins bigint not null default 1,
  primary key (login_day,email)
);
alter table public.feedback_login_days enable row level security;
revoke all on public.feedback_login_days from public, anon, authenticated;

create or replace function public.require_college_auth_email()
returns trigger language plpgsql set search_path = '' as $$
begin
  if lower(coalesce(new.email,'')) !~ '^[^@[:space:]]+@bcnchainat[.]ac[.]th$' then
    raise exception 'College email required';
  end if;
  return new;
end;
$$;
drop trigger if exists feedback_college_email on auth.users;
create trigger feedback_college_email before insert or update of email on auth.users
for each row execute function public.require_college_auth_email();

create or replace function public.count_feedback_logins()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.last_sign_in_at is not null and new.email_confirmed_at is not null and
    lower(new.email) ~ '^[^@[:space:]]+@bcnchainat[.]ac[.]th$' and
    (tg_op='INSERT' or new.last_sign_in_at is distinct from old.last_sign_in_at) then
    insert into public.feedback_login_days(login_day,email)
    values ((new.last_sign_in_at at time zone 'Asia/Bangkok')::date, lower(new.email))
    on conflict(login_day,email) do update set sign_ins=public.feedback_login_days.sign_ins+1;
  end if;
  return new;
end;
$$;
revoke all on function public.count_feedback_logins() from public, anon, authenticated;
drop trigger if exists feedback_verified_login on auth.users;
create trigger feedback_verified_login after insert or update of last_sign_in_at on auth.users
for each row execute function public.count_feedback_logins();

create or replace function public.feedback_usage_report()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare today date := (now() at time zone 'Asia/Bangkok')::date;
begin
  if not public.is_course_feedback_admin() then raise insufficient_privilege; end if;
  return (with accounts as (
    select email, sum(sign_ins) as visits,max(login_day) as last_day,
      bool_or(login_day=today) as seen_today
    from public.feedback_login_days where login_day between today-29 and today group by email
  ) select jsonb_build_object('today',count(*) filter(where seen_today),'users',count(*),
    'visits',coalesce(sum(visits),0),'accounts',coalesce(jsonb_agg(to_jsonb(accounts) order by last_day desc,email),'[]'::jsonb)) from accounts);
end;
$$;
revoke all on function public.feedback_usage_report() from public, anon;
grant execute on function public.feedback_usage_report() to authenticated;

create or replace function public.feedback_college_member()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists(select 1 from public.profiles p join auth.users u on u.id=p.id
    where p.id=auth.uid() and p.is_active and u.email_confirmed_at is not null
      and lower(u.email) ~ '^[^@[:space:]]+@bcnchainat[.]ac[.]th$');
$$;
revoke all on function public.feedback_college_member() from public, anon;
grant execute on function public.feedback_college_member() to authenticated;
drop policy if exists feedback_member_insert on public.course_feedback_submissions;
create policy feedback_member_insert on public.course_feedback_submissions as restrictive
for insert to authenticated with check(public.feedback_college_member());
drop policy if exists feedback_member_read on public.course_feedback_courses;
create policy feedback_member_read on public.course_feedback_courses as restrictive
for select to authenticated using(public.feedback_college_member());
commit;