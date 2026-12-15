"use strict";

// ================= 1. คลังกรณีศึกษาผู้ป่วยวิกฤตจำลอง (Body Interact-Inspired Virtual Patients) =================
const cases = [
  {
    id: "sepsis",
    title: "กรณี 1 · Septic Shock & Hypoperfusion",
    tag: "CLO 1 · การประเมินและสื่อสารความเสี่ยง (SBAR)",
    difficulty: "ระดับกลาง",
    setting: "ICU อายุรกรรม · เตียงจำลอง 01",
    patientAvatar: "👴🏻",
    patientMeta: "ชาย อายุ 67 ปี · Dx: Severe UTI / Suspected Sepsis",
    scenario: "ผู้ป่วยจำลองอายุ 67 ปี รับไว้ใน ICU ด้วยการติดเชื้อทางเดินปัสสาวะ มีไข้สูง 39.2°C ชีพจร 124 ครั้ง/นาที ความดัน 86/50 mmHg หายใจ 28 ครั้ง/นาที ปัสสาวะลดลงเหลือ < 15 mL/hr และเริ่มมีอาการสับสนเฉียบพลัน อาการทรุดลงชัดเจนในช่วง 2 ชั่วโมงล่าสุด",
    task: "ตรวจประเมินตามหลัก ABCDE, ให้การพยาบาลเร่งด่วนตาม Sepsis Bundle เพื่อกู้ชีพความดันและออกซิเจน จากนั้นสรุปรายงานแพทย์แบบ SBAR",
    timeLimitSec: 180,
    initialVitals: { hr: 124, sbp: 86, dbp: 50, spo2: 91, rr: 28, temp: 39.2, gcs: "E3V4M5 (12)" },
    deteriorateStep: { hr: 6, sbp: -6, dbp: -4, spo2: -2, rr: 2 },
    initialCue: "ผู้ป่วยกระสับกระส่าย เหงื่อออกชื้น พูดจาสับสนเล็กน้อย ปลายมือเริ่มเย็น",
    stabilizedCue: "ความดันเริ่มขยับขึ้น (MAP ≥ 65 mmHg) SpO₂ ดีขึ้น ผู้ป่วยเริ่มตอบสนองชัดเจนขึ้น",
    requiredCriticalIds: ["exam_c", "treat_o2", "treat_iv", "treat_sbar"],
    simActions: {
      ask: [
        { id: "ask_onset", label: "🗣️ ถามอาการและระยะเวลาเปลี่ยนแปลง", type: "good", points: 8, result: "พยาบาลเวรก่อนรายงาน: ไข้ขึ้นสูง 2 ชม.ก่อน ความดันค่อยๆ ลดจาก 110/70 เหลือ 86/50 และเริ่มสับสนเมื่อ 30 นาทีที่แล้ว" },
        { id: "ask_allergy", label: "🗣️ ตรวจสอบประวัติแพ้ยาและโรคประจำตัว", type: "good", points: 6, result: "ประวัติ: เบาหวานชนิดที่ 2, ความดันโลหิตสูง, ไม่มีประวัติแพ้ยา (NKDA)" },
        { id: "ask_urine", label: "🗣️ ตรวจสอบปริมาณปัสสาวะ (I/O ล่าสุด)", type: "good", points: 8, result: "Foley's catheter: ปัสสาวะสีเข้ม ออกเพียง 10 mL ในชั่วโมงล่าสุด (Oliguria — สงสัย Renal hypoperfusion)" }
      ],
      exam: [
        { id: "exam_ab", label: "🩺 ตรวจ Airway & ฟังเสียงปอด (A/B)", type: "good", points: 10, result: "Airway โล่ง หายใจเร็วตื้น 28/min, ฟังปอดได้ยินเสียง Clear both lungs, SpO₂ 91%" },
        { id: "exam_c", label: "🩺 ตรวจ Circulation: ชีพจร, Cap refill (C)", type: "critical", points: 14, result: "ชีพจรเร็วเบา 124/min, Capillary refill 4 วินาที, ผิวหนังชื้นเย็น — ยืนยันภาวะ Hypoperfusion!", effect: { hr: -2 } },
        { id: "exam_d", label: "🩺 ประเมินระดับความรู้สึกตัว GCS & ม่านตา (D)", type: "good", points: 10, result: "GCS = E3V4M5 (12/15) ซึมสับสน, Pupils 3 mm RTL both eyes" },
        { id: "exam_e", label: "🩺 ตรวจอุณหภูมิร่างกายและสายสวน (E)", type: "good", points: 6, result: "Temp 39.2°C, สายสวนปัสสาวะมีตะกอนขุ่น ไม่มีผื่นหรือแผลกดทับ" }
      ],
      labs: [
        { id: "lab_lactate", label: "🧪 ส่งตรวจ Serum Lactate & Hemoculture x2", type: "good", points: 12, result: "ผลด่วน (STAT): Serum Lactate = 4.2 mmol/L (สูงผิดปกติ > 2.0 บ่งชี้ภาวะ Tissue hypoxia) · เก็บ Hemoculture ก่อนให้ยาปฏิชีวนะแล้ว" },
        { id: "lab_cbc", label: "🧪 ส่งตรวจ CBC, BUN/Cr, Electrolytes", type: "good", points: 6, result: "WBC 19,800 (PMN 89%), Cr 1.9 mg/dL (เพิ่มขึ้นจากเดิม 0.9 — สงสัย AKI)" },
        { id: "lab_dtx", label: "🧪 ตรวจน้ำตาลปลายนิ้ว (DTX)", type: "good", points: 6, result: "DTX = 168 mg/dL (ไม่ใช่ภาวะน้ำตาลต่ำที่ทำให้สับสน)" }
      ],
      treat: [
        { id: "treat_o2", label: "💨 ให้ออกซิเจน (O₂ Mask with bag / Cannula)", type: "critical", points: 16, result: "ให้ออกซิเจนตามแนวทางทันที SpO₂ ค่อยๆ เพิ่มขึ้นและหายใจเหนื่อยน้อยลง", effect: { spo2: 6, rr: -4 } },
        { id: "treat_iv", label: "💧 เปิดเส้นให้สารน้ำ IV Crystalloid (NSS Bolus)", type: "critical", points: 18, result: "ให้สารน้ำ 0.9% NSS 500–1,000 mL IV load ตาม Sepsis Bundle ความดันโลหิตค่อยๆ ขยับขึ้นและชีพจรช้าลง", effect: { sbp: 18, dbp: 12, hr: -14 } },
        { id: "treat_sbar", label: "📞 รายงานแพทย์ทันทีด้วย SBAR เพื่อขอคำสั่ง ATB/Vasopressor", type: "critical", points: 18, result: "แพทย์รับทราบ SBAR สั่งเริ่ม Broad-spectrum Antibiotic หลังเก็บ Hemoculture และเตรียม Norepinephrine หาก MAP < 65", effect: { sbp: 8, dbp: 6, hr: -6 } },
        { id: "treat_wait", label: "⏳ รอวัดสัญญาณชีพรอบถัดไปในอีก 1 ชั่วโมง", type: "harmful", points: -15, result: "⚠️ อันตราย! การรอช้าในภาวะ Septic Shock ทำให้ความดันตกหนักขึ้นและอวัยวะขาดเลือด!", effect: { sbp: -10, dbp: -6, hr: 10, spo2: -3 } },
        { id: "treat_oral", label: "🥤 ให้ผู้ป่วยดื่มน้ำเกลือแร่ทางปาก", type: "harmful", points: -12, result: "⚠️ ไม่ปลอดภัย! ผู้ป่วยเริ่มสับสน (GCS 12) เสี่ยงสำลักสูง และไม่สามารถแก้ภาวะ Septic Shock ด้วยการดื่มน้ำได้", effect: { spo2: -4, rr: 3 } }
      ]
    },
    pre: [
      { q: "ข้อมูลใดบ่งชี้ว่าผู้ป่วยรายนี้ต้องได้รับการประเมินซ้ำและกู้ชีพทางระบบไหลเวียนโลหิตอย่างเร่งด่วน?", a: ["ไข้ 39°C เพียงอย่างเดียว", "ความดันโลหิตต่ำร่วมกับอาการสับสนและปริมาณปัสสาวะลดลง", "อายุ 67 ปีของผู้ป่วย"], key: 1 },
      { q: "การรายงานแพทย์แบบ SBAR ในส่วน Assessment (A) ควรเน้นย้ำประเด็นใด?", a: ["เพียงชื่อและเตียงผู้ป่วย", "ข้อประเมินสภาพ อาการทรุดลง และความเสี่ยงของ Septic shock ในปัจจุบัน", "คำสั่งการรักษาที่ไม่เคยได้รับ"], key: 1 }
    ],
    post: [
      { q: "เมื่อพบความดันโลหิตตกและระดับความรู้สึกตัวเปลี่ยนแปลงพร้อมกัน ควรดำเนินกิจกรรมการพยาบาลใดเป็นลำดับแรก?", a: ["รอวัดสัญญาณชีพในรอบถัดไปตามเวลาปกติ", "ประเมินสภาพซ้ำทันที กู้ชีพ ABC/สารน้ำ และรายงานทีมตาม Sepsis Protocol", "บันทึกสรุปเวรหลังผู้ป่วยย้ายตึก"], key: 1 },
      { q: "หลักฐานเชิงประจักษ์ที่มีประโยชน์ที่สุดใน SBAR สำหรับกรณีนี้คือข้อใด?", a: ["แนวโน้มความดัน ชีพจร อัตราการหายใจ ระดับความรู้สึกตัว Lactate และปริมาณปัสสาวะ", "ความเห็นส่วนตัวที่ไม่มีตัวเลขยืนยัน", "ประวัติโรคประจำตัวในวัยเด็ก"], key: 0 }
    ],
    feedback: "จุดเน้นสำคัญ: ไวต่อสัญญาณเตือนวิกฤต (Early Warning Signs) ของ Septic Shock ได้แก่ BP ต่ำ, HR เร็ว, สับสน, ปัสสาวะออกน้อย, Lactate สูง รีบประเมิน ABCDE ให้ O₂ + สารน้ำ IV + เก็บ Hemoculture ก่อน ATB และรายงานแพทย์ด้วย SBAR อย่างทันเวลา"
  },
  {
    id: "respiratory",
    title: "กรณี 2 · Acute Respiratory Failure & Ventilator Alarm",
    tag: "CLO 1 · ABCDE & การเฝ้าระวังเครื่องช่วยหายใจ",
    difficulty: "ระดับกลาง",
    setting: "ICU ศัลยกรรม · เตียงจำลอง 02",
    patientAvatar: "👨🏻",
    patientMeta: "ชาย อายุ 54 ปี · On ET-Tube & Mechanical Ventilator",
    scenario: "ผู้ป่วยจำลองอายุ 54 ปี ใช้เครื่องช่วยหายใจใน ICU ค่า SpO₂ ลดลงจาก 96% เหลือ 86% มีเสียงสัญญาณเตือน High Pressure Alarm ดังต่อเนื่อง ผู้ป่วยหายใจต้านเครื่อง (Fighting) กระสับกระส่าย และได้ยินเสียงเสมหะครืดคราด",
    task: "ประเมินตัวผู้ป่วยและระบบทางเดินหายใจทันที (Look at the patient first) แก้ไขสาเหตุ High Pressure Alarm อย่างปลอดภัย และรายงานทีมตามขั้นตอน",
    timeLimitSec: 180,
    initialVitals: { hr: 118, sbp: 148, dbp: 88, spo2: 86, rr: 30, temp: 37.6, gcs: "E3VtM5" },
    deteriorateStep: { hr: 6, sbp: 5, dbp: 3, spo2: -3, rr: 2 },
    initialCue: "เสียง High Pressure Alarm ดัง! ผู้ป่วยกระสับกระส่าย ไอต้านเครื่อง SpO₂ ลดลงต่อเนื่อง",
    stabilizedCue: "เสมหะถูกดูดออกหมด ท่อไม่พับงอ High Pressure Alarm หยุดดัง SpO₂ กลับมาที่ 96–98%",
    requiredCriticalIds: ["exam_airway", "exam_lungs", "treat_suction", "treat_o2_100"],
    simActions: {
      ask: [
        { id: "ask_vent", label: "🗣️ ดูค่าตั้งเครื่องช่วยหายใจ (Ventilator Settings)", type: "good", points: 8, result: "Mode: Volume Control, Vt 480 mL, FiO₂ 0.4, PEEP 5, Peak Pressure พุ่งขึ้นเป็น 42 cmH₂O (High Pressure Alarm)" },
        { id: "ask_history", label: "🗣️ ตรวจประวัติการดูดเสมหะครั้งล่าสุด", type: "good", points: 6, result: "บันทึกพยาบาล: ดูดเสมหะครั้งล่าสุดเมื่อ 4 ชั่วโมงก่อน เสมหะเหนียวสีเหลือง" }
      ],
      exam: [
        { id: "exam_airway", label: "🩺 ตรวจ ET-Tube, การกัดท่อ และสายวงจร (A)", type: "critical", points: 15, result: "ตำแหน่ง ET-Tube อยู่คงที่ 22 cm ไม่เลื่อนหลุด สายวงจรไม่พับงอ แต่เห็นเสมหะเหนียวค้างในท่อชัดเจน!", effect: { hr: -2 } },
        { id: "exam_lungs", label: "🩺 ฟังเสียงปอด 2 ข้าง & ดูการขยายตัวทรวงอก (B)", type: "critical", points: 15, result: "ทรวงอกขยายเท่ากัน 2 ข้าง (ไม่พบ Pneumothorax) ฟังได้ยินเสียง Rhonchi ดังชัดเจนทั้งสองข้าง", effect: { spo2: 1 } },
        { id: "exam_circ", label: "🩺 ประเมินสัญญาณชีพและปลายมือเขียว (C)", type: "good", points: 8, result: "HR 118/min, BP 148/88 mmHg (สูงจากภาวะ Hypoxia & Agitation), ปลายนิ้วเริ่มคล้ำเล็กน้อย" },
        { id: "exam_neuro", label: "🩺 ประเมินอาการกระสับกระส่าย & ระดับสติ (D)", type: "good", points: 6, result: "ผู้ป่วยลืมตา พยักหน้าได้ แสดงท่าทางอึดอัดหายใจไม่สะดวก" }
      ],
      labs: [
        { id: "lab_abg", label: "🧪 พิจารณาตรวจ Arterial Blood Gas (ABG)", type: "good", points: 10, result: "ผล ABG: pH 7.31, PaCO₂ 52 mmHg, PaO₂ 58 mmHg (Acute Respiratory Acidosis with Hypoxemia)" },
        { id: "lab_cxr", label: "🧪 ตรวจดูภาพถ่ายรังสีทรวงอก (Portable CXR)", type: "good", points: 6, result: "CXR: ปลาย ET-Tube อยู่เหนือ Carina 3 cm ปอดขยายตัวดี ไม่มีภาวะลมรั่วในช่องเยื่อหุ้มปอด" }
      ],
      treat: [
        { id: "treat_o2_100", label: "💨 กด Pre-oxygenation (O₂ 100%) ก่อนทำหัตถการ", type: "critical", points: 16, result: "ให้ O₂ 100% นาน 30–60 วินาที ป้องกันภาวะ Hypoxemia ระหว่างดูดเสมหะ SpO₂ เริ่มขยับขึ้น", effect: { spo2: 5, hr: -6 } },
        { id: "treat_suction", label: "🧼 ดูดเสมหะ (Sterile Suctioning) ไม่เกิน 10-15 วินาที/ครั้ง", type: "critical", points: 20, result: "ดูดเสมหะเหนียวข้นออกได้ปริมาณมาก! เสียง High Pressure Alarm หยุดลงทันที Peak Pressure ลดเหลือ 24 cmH₂O", effect: { spo2: 8, rr: -8, hr: -16, sbp: -14, dbp: -8 } },
        { id: "treat_hob", label: "🛏️ จัดท่านอนศีรษะสูง 30–45° & ประเมินซ้ำ", type: "good", points: 10, result: "จัดท่า Semi-Fowler's ฟังปอดซ้ำเสียงโล่งขึ้น ผู้ป่วยหายใจสัมพันธ์กับเครื่องได้ดี", effect: { spo2: 2, rr: -2 } },
        { id: "treat_silence", label: "🔇 กดปิดเสียง Alarm แล้วปล่อยไว้โดยไม่ตรวจผู้ป่วย", type: "harmful", points: -18, result: "⚠️ อันตรายร้ายแรง! การปิด Alarm โดยไม่แก้สาเหตุทำให้ผู้ป่วยขาดออกซิเจนรุนแรงและอาจหัวใจหยุดเต้นได้!", effect: { spo2: -6, hr: 12, rr: 4 } },
        { id: "treat_sedate", label: "💉 ฉีดยานอนหลับทันทีโดยไม่ตรวจทางเดินหายใจ", type: "harmful", points: -15, result: "⚠️ ไม่ปลอดภัย! อาการกระสับกระส่ายเกิดจากเสมหะอุดกั้นและขาดออกซิเจน การให้ยานอนหลับก่อนแก้ Airway เป็นอันตรายมาก", effect: { spo2: -5, rr: -4 } }
      ]
    },
    pre: [
      { q: "เมื่อได้ยินสัญญาณเตือนของเครื่องช่วยหายใจพร้อม SpO₂ ลดลง สิ่งแรกที่พยาบาลต้องทำคืออะไร?", a: ["ประเมินตัวผู้ป่วย สภาพหน้าอก และทางเดินหายใจ (Airway/Breathing) ทันที", "ค้นหาคู่มือการใช้งานเครื่องช่วยหายใจ", "กดปิดเสียงเตือนและปรับค่าตัวเลขหน้าจอให้สูงขึ้น"], key: 0 },
      { q: "หากพบผู้ป่วยหายใจต้านเครื่องและมีเสมหะคั่งค้าง ควรเลือกการปฏิบัติใด?", a: ["ให้ยาระงับประสาททันทีโดยไม่ประเมินเสมหะ", "ให้ Pre-oxygenation และดูดเสมหะ (Suctioning) ด้วยเทคนิคปลอดเชื้อ", "ถอดท่อช่วยหายใจออกทันที"], key: 1 }
    ],
    post: [
      { q: "หลักการสำคัญในการดูแลผู้ป่วยวิกฤตที่ใช้เครื่องช่วยหายใจคือข้อใด?", a: ["เชื่อถือหน้าจอเครื่องมากกว่าการตรวจร่างกายผู้ป่วย", "ประเมินตัวผู้ป่วยก่อนเสมอเมื่อมีสัญญาณเตือน (Look at the patient first) และแก้สาเหตุทันที", "รอแพทย์มาดูอาการก่อนประเมินทางเดินหายใจ"], key: 1 },
      { q: "การประเมินประสิทธิภาพหลังการดูดเสมหะ (Suctioning) อาศัยสิ่งใดเป็นหลักฐาน?", a: ["เสียงปอดที่โล่งขึ้น, ค่า SpO₂ เพิ่มขึ้น, Peak Pressure ลดลง และหายใจสัมพันธ์กับเครื่อง", "เวลาที่ใช้ในการทำหัตถการ", "ปริมาณน้ำกลั่นที่เหลือในกระบอก"], key: 0 }
    ],
    feedback: "จุดเน้นสำคัญ: หลักการ 'Look at the patient first, not the machine' ประเมิน Airway/ET-Tube และฟังปอดทันที ให้ Pre-oxygenation 100% ก่อนดูดเสมหะแบบ Sterile และประเมินซ้ำหลังทำหัตถการเสมอ"
  },
  {
    id: "hemodynamic",
    title: "กรณี 3 · Post-Op Hemodynamic Instability (Hypovolemic Shock)",
    tag: "CLO 1 · แนวโน้มข้อมูลและการกู้ชีพภาวะช็อก",
    difficulty: "ระดับสูง",
    setting: "ICU ศัลยกรรม · เตียงจำลอง 03",
    patientAvatar: "👵🏻",
    patientMeta: "หญิง อายุ 72 ปี · Post-Op Exploratory Laparotomy 4 ชม.",
    scenario: "ผู้ป่วยจำลองอายุ 72 ปี หลังผ่าตัดใหญ่ในช่องท้องย้ายมา ICU ความดันลดลงจาก 118/72 เหลือ 88/54 mmHg ชีพจรเร็วขึ้นจาก 88 เป็น 118 ครั้ง/นาที ปลายมือเท้าเย็น capillary refill > 3 วินาที ปัสสาวะออกน้อยกว่า 15 mL ในชั่วโมงล่าสุด",
    task: "วิเคราะห์แนวโน้มสัญญาณชีพ ตรวจหาแหล่งการสูญเสียเลือด/สารน้ำ (แผลผ่าตัด & Drain) กู้ชีพเบื้องต้น และรายงานศัลยแพทย์ด้วย SBAR",
    timeLimitSec: 180,
    initialVitals: { hr: 118, sbp: 88, dbp: 54, spo2: 93, rr: 24, temp: 36.4, gcs: "E3V5M6 (14)" },
    deteriorateStep: { hr: 7, sbp: -7, dbp: -4, spo2: -2, rr: 2 },
    initialCue: "ผู้ป่วยบ่นกระหายน้ำ อ่อนเพลีย ผิวซีดเย็น ชีพจรเต้นเร็วขึ้นต่อเนื่อง",
    stabilizedCue: "สารน้ำ IV เข้าได้ดี ทีมศัลยแพทย์เตรียมจองเลือด PRC ความดันเริ่มทรงตัวที่ 104/66 mmHg",
    requiredCriticalIds: ["exam_drain", "exam_circ", "treat_iv_bolus", "treat_sbar_surg"],
    simActions: {
      ask: [
        { id: "ask_or", label: "🗣️ ตรวจสอบบันทึกการผ่าตัด (Estimated Blood Loss)", type: "good", points: 8, result: "OR Note: เสียเลือดระหว่างผ่าตัด 650 mL, ได้รับ LRS 1,500 mL, มีสายระบาย JP Drain 1 เส้นที่หน้าท้อง" },
        { id: "ask_pain", label: "🗣️ สอบถามอาการปวดท้อง/หน้ามืดจากผู้ป่วย", type: "good", points: 6, result: "ผู้ป่วยบอกว่า 'รู้สึกแน่นท้องมากขึ้น เวียนหัว และหิวน้ำมาก'" }
      ],
      exam: [
        { id: "exam_drain", label: "🩺 ตรวจแผลผ่าตัด หน้าท้อง และสายระบาย Drain (E)", type: "critical", points: 18, result: "⚠️ พบเลือดสีแดงสดออกในขวด JP Drain เพิ่มขึ้น 280 mL ใน 1 ชั่วโมง! ผ้าปิดแผลมีเลือดซึมชุ่ม หน้าท้องตึง (สงสัย Post-op internal bleeding!)", effect: { hr: -2 } },
        { id: "exam_circ", label: "🩺 ตรวจชีพจร, Capillary refill & ปัสสาวะ (C)", type: "critical", points: 14, result: "ชีพจรเร็วเบา 118/min, ปลายมือเท้าเย็นซีด, Cap refill 4 วินาที, ปัสสาวะออก 12 mL/hr" },
        { id: "exam_resp", label: "🩺 ตรวจการหายใจ & ฟังเสียงปอด (A/B)", type: "good", points: 8, result: "หายใจเร็ว 24/min ไม่มีเสียงเสมหะ ปอด clear ทั้งสองข้าง SpO₂ 93%" }
      ],
      labs: [
        { id: "lab_hct", label: "🧪 ส่งตรวจ STAT CBC / Hct & Type and Crossmatch", type: "good", points: 14, result: "STAT Hct = 23% (ลดลงจากเดิม 33% ก่อนผ่าตัด!) · ธนาคารเลือดกำลังเตรียมจอง PRC 2 units" },
        { id: "lab_coag", label: "🧪 ตรวจ Coagulogram (PT, PTT, INR)", type: "good", points: 6, result: "INR 1.2, Platelet 185,000/mm³" }
      ],
      treat: [
        { id: "treat_o2_mask", label: "💨 ให้ออกซิเจนเพื่อเพิ่ม Tissue Oxygenation", type: "good", points: 10, result: "ให้ O₂ Cannula 4 LPM SpO₂ เพิ่มเป็น 97%", effect: { spo2: 4, rr: -2 } },
        { id: "treat_iv_bolus", label: "💧 เปิดเส้นเข็มใหญ่ (Large-bore IV) & โหลด NSS/LRS", type: "critical", points: 18, result: "เปิด IV เบอร์ 18 เพิ่ม 1 เส้น และให้ Isotonic Crystalloid 500 mL IV load ความดันเริ่มขยับขึ้น", effect: { sbp: 14, dbp: 10, hr: -12 } },
        { id: "treat_sbar_surg", label: "📞 รายงานศัลยแพทย์ด่วน (SBAR) แจ้ง Drain เลือดสด + BP ตก", type: "critical", points: 18, result: "ศัลยแพทย์รับทราบด่วน! สั่งให้ PRC 2 units ทันที และเตรียมประเมิน Re-exploration หากเลือดยังออกต่อเนื่อง", effect: { sbp: 8, dbp: 6, hr: -8 } },
        { id: "treat_position", label: "🛏️ จัดท่านอนราบ (Supine) / ยกขาสูงเล็กน้อย", type: "good", points: 8, result: "จัดท่านอนราบช่วยเพิ่ม Venous return และเลือดไปเลี้ยงสมอง", effect: { sbp: 4, dbp: 2 } },
        { id: "treat_observe", label: "⏳ รอดูอาการอีก 2 ชั่วโมงค่อยรายงานแพทย์", type: "harmful", points: -18, result: "⚠️ อันตรายมาก! ภาวะเลือดออกหลังผ่าตัดที่ไม่ได้รับการแก้ไขทำให้เข้าสู่ Decompensated Shock อย่างรวดเร็ว!", effect: { sbp: -12, dbp: -8, hr: 14, spo2: -3 } }
      ]
    },
    pre: [
      { q: "ข้อใดแสดงถึงความไวในการตรวจพบภาวะช็อกในระยะแรก (Compensated Shock)?", a: ["ความดันโลหิตปกติเพียงค่าเดียว", "แนวโน้มชีพจรที่ค่อยๆ เร็วขึ้น ร่วมกับปัสสาวะเริ่มลดลงและปลายมือเท้าเย็น", "ผลการตรวจคลื่นไฟฟ้าหัวใจปกติ"], key: 1 },
      { q: "หากพบสายระบายและแผลผ่าตัดมีเลือดซึมร่วมกับความดันตก ควรทำสิ่งใดเป็นลำดับแรก?", a: ["บันทึกปริมาณเลือดที่ออก เปิดเส้นให้สารน้ำทดแทน และรายงานศัลยแพทย์ทันที", "รอสังเกตอาการอีก 2 ชั่วโมง", "ให้ผู้ป่วยดื่มน้ำเกลือแร่"], key: 0 }
    ],
    post: [
      { q: "ตัวชี้วัดที่สะท้อนถึงการไหลเวียนเลือดไปเลี้ยงเนื้อเยื่อส่วนปลาย (Organ Perfusion) ที่ดีขึ้นคือข้อใด?", a: ["ความดันและชีพจรกลับสู่ค่าเป้าหมาย, ปัสสาวะ > 0.5 mL/kg/hr, ปลายมือเท้าอุ่นขึ้น", "ผู้ป่วยนอนหลับได้ต่อเนื่อง", "สีของชุดผู้ป่วย"], key: 0 },
      { q: "คุณภาพของการบันทึกพยาบาลในภาวะวิกฤตต้องประกอบด้วยอะไร?", a: ["เฉพาะตัวเลขปัจจุบัน", "แนวโน้มเวลา, ปริมาณเลือดใน Drain, ข้อมูลก่อน-หลังให้สารน้ำ/เลือด และการประสานงานทีม", "การคาดเดาความรู้สึก"], key: 1 }
    ],
    feedback: "จุดเน้นสำคัญ: การวิเคราะห์แนวโน้ม (Trends Analysis) ตรวจหาสาเหตุการเสียเลือดหลังผ่าตัด (แผล & Drain) ส่ง Hct/Crossmatch เปิดเส้นเข็มใหญ่ให้สารน้ำ และรายงานศัลยแพทย์อย่างรวดเร็ว"
  },
  {
    id: "anaphylaxis",
    title: "กรณี 4 · Anaphylactic Shock เฉียบพลันหลังได้รับยาปฏิชีวนะ",
    tag: "CLO 1 · ภาวะฉุกเฉินเฉียบพลัน & Airway Safety",
    difficulty: "ระดับสูง (เร่งด่วนมาก)",
    setting: "ICU / หอผู้ป่วยใน · เตียงจำลอง 04",
    patientAvatar: "👩🏻",
    patientMeta: "หญิง อายุ 38 ปี · ได้รับ IV Ceftriaxone 5 นาทีก่อน",
    scenario: "ผู้ป่วยจำลองหญิงอายุ 38 ปี เริ่มได้รับยาปฏิชีวนะทางหลอดเลือดดำได้ 5 นาที ทันใดนั้นบ่นคันตามตัว แน่นหน้าอก เสียงแหบ หายใจมีเสียงหวีด (Wheezing/Stridor) ผื่นลมพิษขึ้นทั่วตัว ความดันตกเหลือ 80/46 mmHg ชีพจร 132 ครั้ง/นาที SpO₂ 88%",
    task: "หยุดสาเหตุกระตุ้นทันที ประเมิน Airway/Breathing เตรียมและบริหารยาช่วยชีวิตลำดับแรก (Epinephrine IM) และเรียกทีมกู้ชีพฉุกเฉิน",
    timeLimitSec: 150,
    initialVitals: { hr: 132, sbp: 80, dbp: 46, spo2: 88, rr: 32, temp: 37.0, gcs: "E4V4M6 (14)" },
    deteriorateStep: { hr: 8, sbp: -8, dbp: -5, spo2: -4, rr: 3 },
    initialCue: "ผู้ป่วยหายใจหอบเหนื่อยมาก เสียงแหบ มีผื่นแดงนูนทั่วตัว หน้าบวม ความดันดิ่ง!",
    stabilizedCue: "หยุดยาที่แพ้และได้รับ Epinephrine IM + O₂ + IV Fluid แล้ว เสียงหวีดลดลง ความดันเพิ่มเป็น 106/68 mmHg",
    requiredCriticalIds: ["treat_stop_med", "treat_epi", "treat_o2_high", "treat_call_help"],
    simActions: {
      ask: [
        { id: "ask_trigger", label: "🗣️ ตรวจสอบชนิดยาที่กำลังหยดเข้าเส้นเลือด", type: "good", points: 8, result: "กำลังให้ IV Ceftriaxone 2 g (เริ่มหยดไปได้ 5 นาที) — เป็นตัวกระตุ้น Anaphylaxis ที่ชัดเจน!" }
      ],
      exam: [
        { id: "exam_airway_ana", label: "🩺 ประเมิน Airway: เสียงแหบ ริมฝีปาก/ลิ้นบวม (A)", type: "good", points: 12, result: "ริมฝีปากเริ่มบวม เสียงพูดแหบ ได้ยินเสียง Inspiratory Stridor เบาๆ — เสี่ยง Airway obstruction สูงมาก!" },
        { id: "exam_lung_ana", label: "🩺 ฟังเสียงปอด (B) & ตรวจผื่นผิวหนัง (E)", type: "good", points: 10, result: "ฟังปอดได้ยิน Generalized Wheezing ทั้งสองข้าง มีผื่น Urticaria นูนแดงทั่วลำตัวและแขน" },
        { id: "exam_bp_ana", label: "🩺 ประเมิน Circulation & ชีพจร (C)", type: "good", points: 8, result: "BP 80/46 mmHg, HR 132/min เต้นเร็วเบา — เข้าเกณฑ์ Anaphylactic Shock!" }
      ],
      labs: [
        { id: "lab_ekg", label: "🧪 ติด Continuous ECG & Pulse Oximetry Monitoring", type: "good", points: 8, result: "Sinus Tachycardia 132 bpm, SpO₂ 88% — เฝ้าระวังใกล้ชิดตลอดเวลา" }
      ],
      treat: [
        { id: "treat_stop_med", label: "🛑 หยุดให้ยาปฏิชีวนะ (Stop IV Infusion) ทันที!", type: "critical", points: 20, result: "หยุดสายยา Ceftriaxone ทันที! ป้องกันไม่ให้สารก่อภูมิแพ้เข้าสู่ร่างกายเพิ่ม", effect: { hr: -4 } },
        { id: "treat_epi", label: "💉 บริหาร Epinephrine (1:1,000) 0.3–0.5 mg ฉีดเข้ากล้ามเนื้อ (IM) ทันที", type: "critical", points: 24, result: "ฉีด Epinephrine IM ต้นขาด้านนอก (Vastus lateralis) ทันที! หลอดลมคลายตัว เสียงหวีดลดลง ความดันโลหิตดีขึ้นอย่างรวดเร็ว!", effect: { sbp: 22, dbp: 16, spo2: 6, hr: -18, rr: -8 } },
        { id: "treat_o2_high", label: "💨 ให้ออกซิเจน High-flow (O₂ Mask with bag 10 LPM)", type: "critical", points: 14, result: "ให้ออกซิเจนความเข้มข้นสูงทันที SpO₂ เพิ่มขึ้นอย่างชัดเจน", effect: { spo2: 5, rr: -4 } },
        { id: "treat_call_help", label: "📞 กดสัญญาณเรียกทีมกู้ชีพ/แพทย์ & โหลดสารน้ำ NSS IV", type: "critical", points: 14, result: "ทีมแพทย์มาถึงพร้อมรถ Emergency Cart และให้ NSS 1,000 mL IV load เพื่อพยุงความดัน", effect: { sbp: 10, dbp: 6, hr: -6 } },
        { id: "treat_antihistamine_only", label: "💊 ให้เฉพาะยาแก้แพ้ (CPM) กินแล้วรอดูอาการ", type: "harmful", points: -20, result: "⚠️ อันตรายถึงชีวิต! ยาต้านฮีสตามีนออกฤทธิ์ช้าและไม่สามารถแก้ภาวะหลอดลมตีบหรือช็อกได้ ต้องให้ Epinephrine IM เป็นลำดับแรก!", effect: { sbp: -10, spo2: -5, hr: 10 } }
      ]
    },
    pre: [
      { q: "ยาช่วยชีวิตลำดับแรก (First-line drug) ที่ต้องให้ทันทีในภาวะ Anaphylactic Shock คือยาใด?", a: ["Chlorpheniramine (CPM) แบบรับประทาน", "Epinephrine (1:1,000) ฉีดเข้ากล้ามเนื้อ (IM)", "Paracetamol ลดไข้"], key: 1 },
      { q: "เมื่อสงสัยผู้ป่วยแพ้ยารุนแรงระหว่างให้ยาทางหลอดเลือดดำ สิ่งแรกที่ต้องทำคืออะไร?", a: ["หยุดการให้ยาที่เป็นสาเหตุทันทีและเรียกความช่วยเหลือ", "เร่งอัตราการหยดยาให้หมดขวดเร็วขึ้น", "ให้ผู้ป่วยเดินไปเข้าห้องน้ำ"], key: 0 }
    ],
    post: [
      { q: "ตำแหน่งที่แนะนำในการฉีด Epinephrine IM ในภาวะ Anaphylaxis คือตำแหน่งใด?", a: ["กล้ามเนื้อต้นขาด้านนอก (Anterolateral thigh / Vastus lateralis)", "ฉีดเข้าใต้ผิวหนังหน้าท้อง", "กล้ามเนื้อสะโพก"], key: 0 },
      { q: "อาการใดเป็นสัญญาณอันตรายของทางเดินหายใจอุดกั้น (Impending Airway Obstruction) ในภาวะ Anaphylaxis?", a: ["เสียงแหบ กลืนลำบาก ลิ้นบวม และมีเสียง Inspiratory Stridor", "ปวดเมื่อยกล้ามเนื้อน่อง", "ผิวแห้งเล็กน้อย"], key: 0 }
    ],
    feedback: "จุดเน้นสำคัญ: ใน Anaphylactic Shock ทุกวินาทีมีค่า! 1) หยุดยาที่สงสัยทันที 2) ฉีด Epinephrine IM เป็นยาหลักลำดับแรก 3) ให้ High-flow O₂ + IV NSS + เรียกทีมฉุกเฉิน และเฝ้าระวัง Airway (Stridor) อย่างใกล้ชิด"
  }
];

const rubric = [
  "1. การประเมินและรวบรวมข้อมูลอย่างเป็นระบบ (Systematic Assessment)",
  "2. การคิดวิเคราะห์และจัดลำดับความเร่งด่วน (Clinical Prioritization)",
  "3. ความปลอดภัยและการตัดสินใจตามบทบาท (Safe Decision & Role)",
  "4. การสื่อสารส่งต่อข้อมูลกับทีมวิชาชีพ (SBAR Communication)",
  "5. การบันทึกหลักฐานและการสะท้อนคิด (Documentation & Reflection)"
];

const session = requireLogin();
const storageKey = `nursenote-icu-v1:${session?.email || "guest"}`;
const assessKey = `nursenote-icu-assess-v1:${session?.email || "guest"}`;

const readList = key => {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
};

const readRecords = () => readList(storageKey);
const saveRecords = records => localStorage.setItem(storageKey, JSON.stringify(records));
const readAssessRecords = () => readList(assessKey);
const saveAssessRecords = records => localStorage.setItem(assessKey, JSON.stringify(records));

const app = document.getElementById("app");
let view = "home", selected = null, phase = "pre", answers = {}, draft = null;

// ================= 2. ตัวแปรเครื่องยนต์ Virtual Patient Simulator =================
let sim = null;
let simTimerInterval = null;
let ecgAnimFrame = null;
let ecgX = 0;
let ecgLastY = 36;
let audioCtx = null;

const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const randomCode = () => "ICU-" + Array.from(crypto.getRandomValues(new Uint8Array(5)), x => x.toString(16).padStart(2, "0")).join("").toUpperCase();
const formatClock = sec => {
  const s = Math.max(0, Math.floor(sec));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};

function stopSimEngine() {
  if (simTimerInterval) {
    clearInterval(simTimerInterval);
    simTimerInterval = null;
  }
  if (ecgAnimFrame) {
    cancelAnimationFrame(ecgAnimFrame);
    ecgAnimFrame = null;
  }
}

function playAlarmBeep(isCritical = true) {
  if (!sim || !sim.soundOn) return;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!audioCtx) audioCtx = new Ctx();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = isCritical ? "square" : "sine";
    osc.frequency.value = isCritical ? 880 : 660;
    gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.14);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.15);
  } catch (e) {}
}

function startSimForCase(c) {
  stopSimEngine();
  sim = {
    caseId: c.id,
    vitals: { ...c.initialVitals },
    timeLeft: c.timeLimitSec || 180,
    elapsed: 0,
    activeCategory: "exam",
    doneActionIds: [],
    timeline: [
      { time: "00:00", type: "info", label: "เริ่มสถานการณ์จำลอง", result: c.initialCue }
    ],
    scorePoints: 0,
    safetyErrors: 0,
    stabilized: false,
    soundOn: false,
    firstCriticalSec: null
  };
}

function isSimCritical() {
  if (!sim) return false;
  return sim.vitals.sbp < 90 || sim.vitals.spo2 < 90 || sim.vitals.hr >= 125;
}

function computeSimSummary(c) {
  if (!sim) return { score100: 0, stabilized: false, elapsed: 0, actionsCount: 0, safetyErrors: 0, missedCritical: [] };
  const required = c.requiredCriticalIds || [];
  const hitRequired = required.filter(id => sim.doneActionIds.includes(id));
  const missedCritical = required.filter(id => !sim.doneActionIds.includes(id));

  // คำนวณคะแนน Clinical Judgment (0-100)
  const critScore = required.length ? (hitRequired.length / required.length) * 65 : 65;
  const nonCritGood = sim.doneActionIds.filter(id => !required.includes(id)).length;
  const assessBonus = Math.min(35, nonCritGood * 7);
  const penalty = sim.safetyErrors * 15;
  const finalScore = Math.max(0, Math.min(100, Math.round(critScore + assessBonus - penalty)));

  return {
    score100: finalScore,
    stabilized: hitRequired.length === required.length,
    elapsed: sim.elapsed,
    actionsCount: sim.doneActionIds.length,
    safetyErrors: sim.safetyErrors,
    firstCriticalSec: sim.firstCriticalSec,
    missedCritical
  };
}

function startSimTimersAndECG(c) {
  stopSimEngine();

  // 1. Time Pressure Countdown + Dynamic Deterioration
  simTimerInterval = setInterval(() => {
    if (!sim || phase !== "case") {
      stopSimEngine();
      return;
    }
    sim.elapsed += 1;
    if (sim.timeLeft > 0) sim.timeLeft -= 1;

    // หากผู้ป่วยยังไม่พ้นวิกฤต ทุกๆ 25 วินาที อาการจะค่อยๆ ทรุดลง (Time Pressure)
    if (!sim.stabilized && sim.elapsed > 0 && sim.elapsed % 25 === 0) {
      const d = c.deteriorateStep || { hr: 5, sbp: -5, dbp: -3, spo2: -2, rr: 2 };
      sim.vitals.hr = Math.min(165, sim.vitals.hr + (d.hr || 0));
      sim.vitals.sbp = Math.max(62, sim.vitals.sbp + (d.sbp || 0));
      sim.vitals.dbp = Math.max(36, sim.vitals.dbp + (d.dbp || 0));
      sim.vitals.spo2 = Math.max(74, sim.vitals.spo2 + (d.spo2 || 0));
      sim.vitals.rr = Math.min(42, sim.vitals.rr + (d.rr || 0));

      sim.timeline.unshift({
        time: formatClock(sim.elapsed),
        type: "alert",
        label: "⚠️ อาการผู้ป่วยทรุดลงตามเวลา (Deterioration)",
        result: `BP ${sim.vitals.sbp}/${sim.vitals.dbp}, HR ${sim.vitals.hr}, SpO₂ ${sim.vitals.spo2}% — ต้องรีบประเมินและให้การพยาบาลเร่งด่วน!`
      });
      playAlarmBeep(true);
      updateSimDOM(c);
    } else {
      const clockEl = document.getElementById("simCountdownText");
      if (clockEl) clockEl.textContent = formatClock(sim.timeLeft);
      if (isSimCritical() && sim.elapsed % 3 === 0) playAlarmBeep(true);
    }

    if (sim.timeLeft === 0 && !sim.stabilized) {
      stopSimEngine();
      Swal.fire({
        icon: "warning",
        title: "⏱️ หมดเวลาช่วงวิกฤต!",
        text: "คุณสามารถเขียนสรุป SBAR ด้านล่างเพื่อส่งต่อทีมและไปทำ Post-test ต่อได้ครับ",
        confirmButtonColor: "#0891b2"
      });
    }
  }, 1000);

  // 2. Live ECG Waveform Canvas
  const canvas = document.getElementById("icuEcgCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  ecgX = 0;
  ecgLastY = canvas.height / 2;
  ctx.fillStyle = "#09111a";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  let phaseCounter = 0;
  function drawECG() {
    if (!document.getElementById("icuEcgCanvas") || phase !== "case") return;
    const hr = sim ? sim.vitals.hr : 80;
    const speed = 1.6;
    const beatFrames = Math.max(24, Math.round((60 / Math.max(50, hr)) * 60));
    phaseCounter = (phaseCounter + 1) % beatFrames;
    const p = phaseCounter / beatFrames;

    // สร้างรูปร่างคลื่น P-QRS-T
    const mid = canvas.height * 0.56;
    let y = mid;
    if (p > 0.12 && p < 0.20) y = mid - 5 * Math.sin(((p - 0.12) / 0.08) * Math.PI); // P wave
    else if (p >= 0.24 && p < 0.27) y = mid + 6; // Q
    else if (p >= 0.27 && p < 0.32) y = mid - 26; // R peak
    else if (p >= 0.32 && p < 0.36) y = mid + 10; // S
    else if (p >= 0.48 && p < 0.62) y = mid - 8 * Math.sin(((p - 0.48) / 0.14) * Math.PI); // T wave

    // ล้างแถบด้านหน้าหัวปากกา
    ctx.fillStyle = "#09111a";
    ctx.fillRect(ecgX, 0, 14, canvas.height);

    ctx.strokeStyle = isSimCritical() ? "#f87171" : "#34d399";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ecgX, ecgLastY);
    ecgX += speed;
    if (ecgX >= canvas.width) {
      ecgX = 0;
      ctx.moveTo(0, y);
    } else {
      ctx.lineTo(ecgX, y);
    }
    ctx.stroke();
    ecgLastY = y;

    ecgAnimFrame = requestAnimationFrame(drawECG);
  }
  ecgAnimFrame = requestAnimationFrame(drawECG);
}

function executeSimAction(actionId) {
  if (!selected || !sim) return;
  const c = selected;
  const allActions = [
    ...(c.simActions.ask || []),
    ...(c.simActions.exam || []),
    ...(c.simActions.labs || []),
    ...(c.simActions.treat || [])
  ];
  const act = allActions.find(a => a.id === actionId);
  if (!act || sim.doneActionIds.includes(actionId)) return;

  sim.doneActionIds.push(actionId);
  if (act.type === "critical" && sim.firstCriticalSec === null) {
    sim.firstCriticalSec = sim.elapsed;
  }
  if (act.type === "harmful") {
    sim.safetyErrors += 1;
    playAlarmBeep(true);
  } else {
    sim.scorePoints += (act.points || 5);
  }

  // ปรับค่าสัญญาณชีพตามผลการกระทำแบบ Real-time
  if (act.effect) {
    if (act.effect.hr) sim.vitals.hr = Math.max(60, Math.min(165, sim.vitals.hr + act.effect.hr));
    if (act.effect.sbp) sim.vitals.sbp = Math.max(60, Math.min(160, sim.vitals.sbp + act.effect.sbp));
    if (act.effect.dbp) sim.vitals.dbp = Math.max(35, Math.min(100, sim.vitals.dbp + act.effect.dbp));
    if (act.effect.spo2) sim.vitals.spo2 = Math.max(72, Math.min(100, sim.vitals.spo2 + act.effect.spo2));
    if (act.effect.rr) sim.vitals.rr = Math.max(12, Math.min(42, sim.vitals.rr + act.effect.rr));
  }

  // ตรวจสอบว่าทำหัตถการหลักครบจนผู้ป่วยพ้นขีดอันตรายแล้วหรือยัง
  const req = c.requiredCriticalIds || [];
  const allDone = req.every(id => sim.doneActionIds.includes(id));
  if (allDone && !sim.stabilized) {
    sim.stabilized = true;
    confetti({ particleCount: 45, spread: 60, origin: { y: 0.6 } });
    sim.timeline.unshift({
      time: formatClock(sim.elapsed),
      type: "success",
      label: "✅ ผู้ป่วยพ้นภาวะวิกฤตเบื้องต้น (Stabilized!)",
      result: c.stabilizedCue
    });
  }

  sim.timeline.unshift({
    time: formatClock(sim.elapsed),
    type: act.type === "harmful" ? "harmful" : (act.type === "critical" ? "critical" : "good"),
    label: act.label,
    result: act.result
  });

  updateSimDOM(c);
}

function switchSimCategory(cat) {
  if (!sim || !selected) return;
  sim.activeCategory = cat;
  updateSimDOM(selected);
}

function toggleSimSound() {
  if (!sim) return;
  sim.soundOn = !sim.soundOn;
  const btn = document.getElementById("btnSimSoundToggle");
  if (btn) btn.textContent = sim.soundOn ? "🔊 เสียงเตือน: เปิด" : "🔇 เสียงเตือน: ปิด";
}

function updateSimDOM(c) {
  if (!sim) return;
  const v = sim.vitals;
  const crit = isSimCritical();
  const monitor = document.getElementById("icuMonitorBox");
  if (monitor) monitor.classList.toggle("alarm-active", crit && !sim.stabilized);

  const setText = (id, txt) => { const el = document.getElementById(id); if (el) el.textContent = txt; };
  setText("simValHR", v.hr);
  setText("simValBP", `${v.sbp}/${v.dbp}`);
  setText("simValMAP", Math.round((v.sbp + 2 * v.dbp) / 3));
  setText("simValSpO2", `${v.spo2}%`);
  setText("simValRR", v.rr);
  setText("simValTemp", `${v.temp.toFixed(1)}°C`);
  setText("simCountdownText", formatClock(sim.timeLeft));

  const statusBadge = document.getElementById("simPatientStatusBadge");
  if (statusBadge) {
    if (sim.stabilized) {
      statusBadge.className = "px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400 text-emerald-300 font-black text-[10px]";
      statusBadge.textContent = "✅ STABILIZING · อาการเริ่มคงที่";
    } else if (crit) {
      statusBadge.className = "px-2.5 py-1 rounded-full bg-rose-500/25 border border-rose-400 text-rose-300 font-black text-[10px] animate-pulse";
      statusBadge.textContent = "🚨 CRITICAL · สัญญาณชีพวิกฤต!";
    } else {
      statusBadge.className = "px-2.5 py-1 rounded-full bg-amber-500/25 border border-amber-400 text-amber-300 font-black text-[10px]";
      statusBadge.textContent = "⚠️ UNSTABLE · ต้องเฝ้าระวังใกล้ชิด";
    }
  }

  const cueEl = document.getElementById("simPatientCueText");
  if (cueEl) cueEl.textContent = sim.stabilized ? c.stabilizedCue : c.initialCue;

  const progressEl = document.getElementById("simCriticalProgress");
  if (progressEl) {
    const req = c.requiredCriticalIds || [];
    const hit = req.filter(id => sim.doneActionIds.includes(id)).length;
    progressEl.textContent = `หัตถการช่วยชีวิตหลัก: ${hit} / ${req.length}`;
  }

  // อัปเดตแท็บคำสั่ง
  ["ask", "exam", "labs", "treat"].forEach(cat => {
    const tabBtn = document.getElementById(`simCatBtn_${cat}`);
    if (tabBtn) {
      tabBtn.className = sim.activeCategory === cat
        ? "px-3 py-2 rounded-xl bg-cyan-600 text-white font-black text-[11px] shadow-sm transition"
        : "px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[11px] transition";
    }
  });

  // อัปเดตปุ่มคำสั่งในหมวดที่เลือก
  const actBox = document.getElementById("simActionsGrid");
  if (actBox) {
    const list = c.simActions[sim.activeCategory] || [];
    actBox.innerHTML = list.map(a => {
      const done = sim.doneActionIds.includes(a.id);
      let doneBadge = "";
      if (done) {
        doneBadge = a.type === "harmful"
          ? `<span class="px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 text-[9px] font-black">⚠️ ไม่ปลอดภัย</span>`
          : `<span class="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 text-[9px] font-black">✓ ทำแล้ว</span>`;
      }
      return `
        <button type="button" onclick="executeSimAction('${a.id}')" ${done ? "disabled" : ""}
                class="sim-action-btn w-full text-left p-3 rounded-2xl border-2 flex items-center justify-between gap-2 ${
                  done
                    ? (a.type === "harmful" ? "bg-rose-50/70 border-rose-200 text-rose-800" : "bg-emerald-50/70 border-emerald-200 text-emerald-900")
                    : "bg-white hover:bg-cyan-50/60 border-slate-200 hover:border-cyan-400 text-slate-800 shadow-2xs"
                }">
          <span class="font-bold text-xs leading-snug">${esc(a.label)}</span>
          ${doneBadge}
        </button>
      `;
    }).join("");
  }

  // อัปเดต Timeline Log
  const logBox = document.getElementById("simTimelineLog");
  if (logBox) {
    logBox.innerHTML = sim.timeline.map(item => {
      const tone = item.type === "harmful" || item.type === "alert"
        ? "bg-rose-50 border-rose-200 text-rose-900"
        : item.type === "success" || item.type === "critical"
          ? "bg-emerald-50 border-emerald-200 text-emerald-950"
          : "bg-slate-50 border-slate-200 text-slate-800";
      return `
        <div class="p-2.5 rounded-xl border text-[11px] space-y-0.5 ${tone}">
          <div class="flex justify-between items-center font-black">
            <span>${esc(item.label)}</span>
            <span class="font-mono text-[10px] opacity-70">${esc(item.time)}</span>
          </div>
          <div class="font-medium leading-relaxed opacity-90">${esc(item.result)}</div>
        </div>
      `;
    }).join("");
  }
}

// ================= 3. ระบบสลับแท็บและการแสดงผล =================
function setView(next) {
  if (!session?.isAdmin && next === "assess") {
    Swal.fire({ icon: "error", title: "จำกัดสิทธิ์เฉพาะอาจารย์ 🔒", text: "ส่วนนี้สำหรับอาจารย์นิเทศก์ใช้ตรวจ Rubric" });
    return;
  }
  stopSimEngine();
  view = next;
  ["homeTab", "assessTab", "exportTab"].forEach((id, i) => {
    const el = document.getElementById(id);
    if (el) el.classList.toggle("active", ["home", "assess", "export"][i] === next);
  });
  render();
}

if (!session?.isAdmin) {
  const assessTab = document.getElementById("assessTab");
  if (assessTab) assessTab.classList.add("hidden");
}

document.getElementById("homeTab").onclick = () => setView("home");
document.getElementById("assessTab").onclick = () => setView("assess");
document.getElementById("exportTab").onclick = () => setView("export");

function questionForm(items, label) {
  return `
    <form id="quiz" class="space-y-4">
      <div class="flex items-center justify-between border-b pb-2">
        <span class="px-3 py-1 rounded-full bg-cyan-100 text-cyan-900 font-black text-xs">${label}</span>
        <span class="text-xs text-slate-500 font-bold">2 ข้อ (ข้อละ 1 คะแนน)</span>
      </div>
      <div class="space-y-3">
        ${items.map((item, i) => `
          <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
            <div class="font-black text-xs text-slate-800">${i + 1}. ${esc(item.q)}</div>
            <div class="space-y-1.5 text-xs">
              ${item.a.map((choice, j) => `
                <label class="flex items-center gap-2 p-2.5 rounded-xl bg-white border border-slate-200 cursor-pointer hover:border-cyan-400 transition">
                  <input required type="radio" name="q${i}" value="${j}" class="accent-cyan-600 w-4 h-4">
                  <span class="font-semibold text-slate-700">${esc(choice)}</span>
                </label>
              `).join("")}
            </div>
          </div>
        `).join("")}
      </div>
      <button class="clay-pill-btn w-full py-3 bg-gradient-to-r from-cyan-600 to-teal-600 text-white font-black text-xs shadow-md transition" type="submit">
        บันทึกคำตอบและไปขั้นตอนถัดไป ➔
      </button>
    </form>
  `;
}

function renderHome() {
  if (!selected) {
    stopSimEngine();
    app.innerHTML = `
      <!-- แบนเนอร์หัวเรื่อง -->
      <div class="clay-card p-5 sm:p-6 space-y-2.5 bg-gradient-to-br from-cyan-50/80 via-teal-50/50 to-white">
        <div class="flex items-center justify-between flex-wrap gap-2">
          <div class="flex items-center gap-2.5">
            <span class="clay-icon-badge w-10 h-10 rounded-2xl bg-gradient-to-tr from-cyan-500 to-teal-400 text-white text-xl">🫀</span>
            <div>
              <h2 class="text-base sm:text-lg font-black text-slate-900 leading-tight">Virtual Patient Simulator · ICU Decision Lab</h2>
              <p class="text-[11px] text-cyan-800 font-bold">จำลองผู้ป่วยวิกฤตแบบโต้ตอบ (สไตล์ Body Interact) พร้อมจอ Monitor สด & Time Pressure</p>
            </div>
          </div>
          <span class="px-3 py-1 rounded-full bg-slate-900 text-emerald-300 font-black text-[10px] shadow-xs">LIVE ECG MONITOR</span>
        </div>
        <p class="text-xs text-slate-600 leading-relaxed font-semibold">
          เรียนรู้ครบวงจร 4 ขั้นตอน: <strong>1. Pre-test</strong> ➔ <strong>2. จำลองดูแลผู้ป่วยวิกฤต (ABCDE / Labs / Meds / SBAR)</strong> ➔ <strong>3. Post-test</strong> ➔ <strong>4. Automated Debriefing & Reflection</strong>
        </p>
        <div class="flex flex-wrap gap-2 pt-0.5 text-[11px] font-bold text-cyan-800">
          <span class="px-2.5 py-1 rounded-full bg-cyan-100">🎯 CLO 1: Clinical Judgment</span>
          <span class="px-2.5 py-1 rounded-full bg-teal-100">⏱️ Time Pressure Simulation</span>
          <span class="px-2.5 py-1 rounded-full bg-amber-100 text-amber-900">🔬 Research & PSF Evidence</span>
        </div>
      </div>

      <!-- รายการกรณีศึกษา (4 เคสวิกฤต) -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        ${cases.map(c => `
          <div class="clay-card p-5 flex flex-col justify-between space-y-4 hover:shadow-xl transition">
            <div class="space-y-2">
              <div class="flex items-center justify-between gap-2">
                <span class="px-2.5 py-1 rounded-full bg-cyan-100 text-cyan-900 font-black text-[10px]">${esc(c.tag)}</span>
                <span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-black text-[10px]">${esc(c.difficulty || "ระดับกลาง")}</span>
              </div>
              <div class="flex items-center gap-2.5 pt-1">
                <div class="w-11 h-11 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center text-2xl shrink-0">${c.patientAvatar || "🏥"}</div>
                <div>
                  <h3 class="text-sm font-black text-slate-800 leading-snug">${esc(c.title)}</h3>
                  <div class="text-[11px] font-bold text-slate-500">${esc(c.patientMeta)}</div>
                </div>
              </div>
              <p class="text-[11px] text-slate-600 line-clamp-3 leading-relaxed">${esc(c.scenario)}</p>
              <div class="flex flex-wrap gap-1.5 text-[10px] font-mono font-bold text-slate-600 pt-1">
                <span class="px-2 py-0.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200">BP ${c.initialVitals.sbp}/${c.initialVitals.dbp}</span>
                <span class="px-2 py-0.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200">HR ${c.initialVitals.hr}</span>
                <span class="px-2 py-0.5 rounded-lg bg-sky-50 text-sky-700 border border-sky-200">SpO₂ ${c.initialVitals.spo2}%</span>
                <span class="px-2 py-0.5 rounded-lg bg-slate-100 text-slate-700">⏱️ ${formatClock(c.timeLimitSec)}</span>
              </div>
            </div>
            <button data-case="${c.id}" class="clay-pill-btn w-full py-2.5 bg-gradient-to-r from-cyan-600 to-teal-600 hover:opacity-95 text-white font-black text-xs shadow-sm flex items-center justify-center gap-1.5 transition">
              <span>🚀 เข้าห้องจำลองกรณีศึกษานี้</span>
            </button>
          </div>
        `).join("")}
      </div>
    `;

    app.querySelectorAll("[data-case]").forEach(b => {
      b.onclick = () => {
        selected = cases.find(c => c.id === b.dataset.case);
        phase = "pre";
        answers = {};
        draft = { code: randomCode(), caseId: selected.id, startedAt: new Date().toISOString() };
        render();
      };
    });
    return;
  }

  const c = selected;
  let inner = `
    <div class="flex items-center justify-between pb-1 flex-wrap gap-2">
      <button id="back" class="clay-pill-btn px-4 py-2 bg-white text-slate-700 hover:text-slate-900 font-bold text-xs shadow-xs flex items-center gap-1.5">
        <span>← กลับเลือกกรณี</span>
      </button>
      <span class="text-xs font-black text-cyan-900 bg-white/80 px-3 py-1.5 rounded-full border border-white shadow-2xs">
        รหัสผู้เรียน: <span class="font-mono text-cyan-700">${draft.code}</span>
      </span>
    </div>
    <div class="clay-card p-4 sm:p-6 space-y-4">
      <div class="border-b pb-2.5 flex flex-wrap justify-between items-start gap-2">
        <div>
          <span class="px-2.5 py-0.5 rounded-full bg-cyan-100 text-cyan-900 font-black text-[10px]">${esc(c.tag)}</span>
          <h2 class="text-base sm:text-lg font-black text-slate-800 mt-1">${esc(c.title)}</h2>
        </div>
        <span class="text-[11px] font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-xl">${esc(c.setting)}</span>
      </div>
  `;

  if (phase === "pre") {
    inner += questionForm(c.pre, "ขั้นตอนที่ 1 / 4 · Pre-test (แบบทดสอบก่อนเรียน)");
  }

  if (phase === "case") {
    if (!sim || sim.caseId !== c.id) startSimForCase(c);
    const v = sim.vitals;

    inner += `
      <div class="space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="px-3 py-1 rounded-full bg-amber-100 text-amber-900 font-black text-xs">ขั้นตอนที่ 2 / 4 · Virtual Patient Simulator (ABCDE & Clinical Decision)</span>
          <div class="flex items-center gap-2">
            <span id="simCriticalProgress" class="px-2.5 py-1 rounded-full bg-indigo-100 text-indigo-900 font-black text-[11px]">หัตถการช่วยชีวิตหลัก: 0 / ${c.requiredCriticalIds.length}</span>
            <button type="button" id="btnSimSoundToggle" onclick="toggleSimSound()" class="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[11px]">
              ${sim.soundOn ? "🔊 เสียงเตือน: เปิด" : "🔇 เสียงเตือน: ปิด"}
            </button>
          </div>
        </div>

        <!-- 1. จอ Virtual ICU Monitor (สไตล์ Body Interact) -->
        <div id="icuMonitorBox" class="icu-monitor p-4 sm:p-5 text-white space-y-3 ${isSimCritical() && !sim.stabilized ? "alarm-active" : ""}">
          <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-700/80 pb-2.5">
            <div class="flex items-center gap-2.5">
              <div class="w-10 h-10 rounded-2xl bg-slate-800 border border-slate-600 flex items-center justify-center text-2xl">${c.patientAvatar}</div>
              <div>
                <div class="text-xs font-black text-slate-100">${esc(c.patientMeta)}</div>
                <div id="simPatientCueText" class="text-[11px] text-amber-300 font-semibold">${esc(sim.stabilized ? c.stabilizedCue : c.initialCue)}</div>
              </div>
            </div>
            <div class="flex items-center gap-2">
              <span id="simPatientStatusBadge" class="px-2.5 py-1 rounded-full bg-rose-500/25 border border-rose-400 text-rose-300 font-black text-[10px]">🚨 CRITICAL</span>
              <div class="px-3 py-1 rounded-xl bg-slate-800 border border-slate-600 text-center">
                <div class="text-[9px] text-slate-400 font-bold">TIME LEFT</div>
                <div id="simCountdownText" class="font-mono font-black text-sm text-amber-400 leading-none">${formatClock(sim.timeLeft)}</div>
              </div>
            </div>
          </div>

          <!-- คลื่น ECG สด + ค่าสัญญาณชีพ -->
          <div class="grid grid-cols-1 md:grid-cols-3 gap-3 items-center">
            <div class="md:col-span-2 bg-[#09111a] rounded-2xl border border-slate-700/80 p-2 relative overflow-hidden">
              <div class="flex justify-between text-[10px] font-mono text-emerald-400 px-1 mb-1">
                <span>LEAD II · ECG</span>
                <span>25 mm/s</span>
              </div>
              <canvas id="icuEcgCanvas" width="460" height="74" class="w-full h-[74px] block rounded-lg"></canvas>
            </div>

            <div class="grid grid-cols-2 gap-2 font-mono">
              <div class="p-2 rounded-xl bg-slate-800/80 border border-slate-700">
                <div class="text-[9px] text-emerald-400 font-bold">HR (bpm)</div>
                <div id="simValHR" class="text-xl font-black text-emerald-300">${v.hr}</div>
              </div>
              <div class="p-2 rounded-xl bg-slate-800/80 border border-slate-700">
                <div class="text-[9px] text-sky-400 font-bold">SpO₂ (%)</div>
                <div id="simValSpO2" class="text-xl font-black text-sky-300">${v.spo2}%</div>
              </div>
              <div class="p-2 rounded-xl bg-slate-800/80 border border-slate-700 col-span-2 flex justify-between items-baseline">
                <div>
                  <div class="text-[9px] text-rose-400 font-bold">NIBP (mmHg)</div>
                  <div id="simValBP" class="text-lg font-black text-rose-300">${v.sbp}/${v.dbp}</div>
                </div>
                <div class="text-right">
                  <div class="text-[9px] text-slate-400">MAP</div>
                  <div id="simValMAP" class="text-sm font-black text-amber-300">${Math.round((v.sbp + 2 * v.dbp) / 3)}</div>
                </div>
              </div>
              <div class="p-1.5 rounded-xl bg-slate-800/80 border border-slate-700 flex justify-between items-center text-[11px]">
                <span class="text-amber-400 font-bold">RR</span>
                <span id="simValRR" class="font-black text-white">${v.rr}</span>
              </div>
              <div class="p-1.5 rounded-xl bg-slate-800/80 border border-slate-700 flex justify-between items-center text-[11px]">
                <span class="text-purple-400 font-bold">T</span>
                <span id="simValTemp" class="font-black text-white">${v.temp.toFixed(1)}°C</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 2. แผงคำสั่งโต้ตอบ (ซ้าย) + บันทึกเหตุการณ์เรียลไทม์ (ขวา) -->
        <div class="grid grid-cols-1 lg:grid-cols-5 gap-4">
          <div class="lg:col-span-3 space-y-2.5 bg-slate-50/80 p-3.5 rounded-2xl border border-slate-200">
            <div class="flex flex-wrap gap-1.5">
              <button type="button" id="simCatBtn_ask" onclick="switchSimCategory('ask')">🗣️ ซักประวัติ</button>
              <button type="button" id="simCatBtn_exam" onclick="switchSimCategory('exam')">🩺 ตรวจ ABCDE</button>
              <button type="button" id="simCatBtn_labs" onclick="switchSimCategory('labs')">🧪 ตรวจ Lab/EKG</button>
              <button type="button" id="simCatBtn_treat" onclick="switchSimCategory('treat')">💉 หัตถการ & ยา</button>
            </div>
            <div id="simActionsGrid" class="space-y-2"></div>
          </div>

          <div class="lg:col-span-2 bg-white p-3.5 rounded-2xl border border-slate-200 flex flex-col space-y-2">
            <div class="text-xs font-black text-slate-800 flex items-center justify-between border-b pb-1.5">
              <span>📜 บันทึกการตัดสินใจ (Decision Log)</span>
              <span class="text-[10px] text-cyan-700 font-bold">Real-time</span>
            </div>
            <div id="simTimelineLog" class="space-y-2 max-h-64 overflow-y-auto custom-scroll pr-1"></div>
          </div>
        </div>

        <!-- 3. สรุปวิเคราะห์และการสื่อสาร SBAR -->
        <div class="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-200 space-y-2">
          <div class="font-black text-xs text-indigo-950">📝 ภารกิจสรุป SBAR หลังดูแลผู้ป่วยวิกฤต:</div>
          <p class="text-[11px] text-indigo-900 font-semibold">${esc(c.task)}</p>
          <textarea id="analysis" required rows="3" placeholder="เขียนสรุป SBAR (Situation · Background · Assessment · Recommendation) จากข้อมูลที่ตรวจพบในห้องจำลอง..." class="w-full text-xs p-3 rounded-2xl border border-indigo-200 outline-none focus:border-cyan-500 bg-white font-medium"></textarea>
        </div>

        <div class="pt-1">
          <button id="toPost" class="clay-pill-btn w-full py-3 bg-gradient-to-r from-cyan-600 to-teal-600 text-white font-black text-xs shadow-md">
            จบช่วงจำลอง · บันทึก SBAR และไปทำ Post-test ➔
          </button>
        </div>
      </div>
    `;
  }

  if (phase === "post") {
    stopSimEngine();
    inner += questionForm(c.post, "ขั้นตอนที่ 3 / 4 · Post-test (แบบทดสอบหลังเรียน)");
  }

  if (phase === "reflection") {
    stopSimEngine();
    const simRes = draft.simSummary || { score100: 0, stabilized: false, elapsed: 0, actionsCount: 0, safetyErrors: 0, missedCritical: [] };
    const allActs = [...(c.simActions.ask || []), ...(c.simActions.exam || []), ...(c.simActions.labs || []), ...(c.simActions.treat || [])];
    const missedLabels = (simRes.missedCritical || []).map(id => allActs.find(a => a.id === id)?.label || id);

    inner += `
      <div class="space-y-4">
        <span class="px-3 py-1 rounded-full bg-purple-100 text-purple-900 font-black text-xs">ขั้นตอนที่ 4 / 4 · Automated Debriefing & Reflection</span>

        <!-- การ์ดคะแนน Debriefing รวม (Pre/Post + Virtual Patient Score) -->
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
          <div class="p-3 rounded-2xl bg-slate-50 border border-slate-200">
            <div class="text-[10px] font-bold text-slate-500">Pre ➔ Post Test</div>
            <div class="text-base font-black text-slate-800">${draft.preScore}/2 ➔ <span class="text-emerald-600">${draft.postScore}/2</span></div>
          </div>
          <div class="p-3 rounded-2xl bg-cyan-50 border border-cyan-200">
            <div class="text-[10px] font-bold text-cyan-800">Clinical Judgment</div>
            <div class="text-base font-black text-cyan-700">${simRes.score100} / 100</div>
          </div>
          <div class="p-3 rounded-2xl bg-amber-50 border border-amber-200">
            <div class="text-[10px] font-bold text-amber-800">เวลาที่ใช้</div>
            <div class="text-base font-black text-amber-700">${formatClock(simRes.elapsed)}</div>
          </div>
          <div class="p-3 rounded-2xl ${simRes.safetyErrors > 0 ? "bg-rose-50 border-rose-200" : "bg-emerald-50 border-emerald-200"}">
            <div class="text-[10px] font-bold ${simRes.safetyErrors > 0 ? "text-rose-700" : "text-emerald-700"}">Patient Safety</div>
            <div class="text-sm font-black ${simRes.safetyErrors > 0 ? "text-rose-700" : "text-emerald-700"}">${simRes.safetyErrors > 0 ? `⚠️ พลาด ${simRes.safetyErrors} จุด` : "✅ ปลอดภัย 100%"}</div>
          </div>
        </div>

        ${missedLabels.length ? `
          <div class="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs space-y-1">
            <div class="font-black text-amber-950">📌 หัตถการสำคัญที่ยังไม่ได้ทำในห้องจำลอง (Learning Gap):</div>
            <ul class="list-disc pl-5 text-amber-900 font-semibold space-y-0.5">
              ${missedLabels.map(m => `<li>${esc(m)}</li>`).join("")}
            </ul>
          </div>
        ` : `
          <div class="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs font-black text-emerald-800">
            🌟 ยอดเยี่ยมมาก! คุณดำเนินการประเมินและช่วยชีวิตผู้ป่วยวิกฤตได้ครบทุกขั้นตอนสำคัญ
          </div>
        `}

        <div class="p-3.5 rounded-2xl bg-indigo-50/70 border border-indigo-200 text-xs space-y-1">
          <div class="font-black text-indigo-950">💡 สรุปประเด็นการเรียนรู้สำคัญ (Expert Debriefing):</div>
          <p class="text-indigo-900 leading-relaxed font-semibold">${esc(c.feedback)}</p>
        </div>

        <div class="space-y-1.5">
          <label for="reflection" class="block font-black text-xs text-slate-700">
            💭 บันทึกการสะท้อนคิด (Self-Reflection):
          </label>
          <textarea id="reflection" required rows="3" placeholder="สิ่งที่ฉันสังเกตเห็นจากการจำลองสถานการณ์ เหตุผลในการตัดสินใจ และสิ่งที่จะปรับปรุงเมื่อขึ้นฝึกจริง..." class="w-full text-xs p-3 rounded-2xl border border-slate-300 outline-none focus:border-cyan-500 bg-slate-50 font-medium"></textarea>
        </div>

        <div class="pt-1">
          <button id="finish" class="clay-pill-btn w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-700 text-white font-black text-xs shadow-md">
            ✅ จบกรณีศึกษาและบันทึกผลการเรียน
          </button>
        </div>
      </div>
    `;
  }

  if (phase === "done") {
    stopSimEngine();
    const simRes = draft.simSummary || {};
    inner += `
      <div class="text-center space-y-4 py-4">
        <div class="w-16 h-16 rounded-3xl bg-emerald-100 text-emerald-700 text-3xl mx-auto flex items-center justify-center clay-icon-badge shadow-md">
          🎉
        </div>
        <div class="space-y-1">
          <h3 class="text-base font-black text-slate-800">เสร็จสิ้นการจำลองกรณีศึกษาเรียบร้อยแล้ว!</h3>
          <p class="text-xs text-slate-500 font-semibold">ผลคะแนน Pre/Post, คะแนน Clinical Judgment และ SBAR ถูกบันทึกเรียบร้อยแล้ว</p>
        </div>

        <div class="max-w-xs mx-auto p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-2">
          <div class="flex justify-between items-center border-b pb-1">
            <span class="text-slate-500 font-bold">รหัสผู้เรียน (Code):</span>
            <span class="font-mono font-black text-cyan-800 text-sm">${esc(draft.code)}</span>
          </div>
          <div class="flex justify-between items-center">
            <span class="text-slate-500 font-bold">Pre ➔ Post Test:</span>
            <span class="font-black text-slate-800">${draft.preScore}/2 ➔ <span class="text-emerald-700">${draft.postScore}/2</span></span>
          </div>
          <div class="flex justify-between items-center">
            <span class="text-slate-500 font-bold">Simulation Score:</span>
            <span class="font-black text-cyan-700">${simRes.score100 ?? "-"} / 100</span>
          </div>
        </div>

        <div class="flex justify-center gap-2 pt-2">
          <button id="doneBack" class="clay-pill-btn px-6 py-2.5 bg-slate-800 hover:bg-slate-900 text-white font-black text-xs shadow-md">
            กลับหน้ารวมกรณีศึกษา
          </button>
        </div>
      </div>
    `;
  }

  app.innerHTML = inner + `</div>`;

  const backBtn = document.getElementById("back");
  if (backBtn) backBtn.onclick = () => { stopSimEngine(); selected = null; sim = null; render(); };

  const doneBack = document.getElementById("doneBack");
  if (doneBack) doneBack.onclick = () => { stopSimEngine(); selected = null; sim = null; render(); };

  if (phase === "pre" || phase === "post") {
    document.getElementById("quiz").onsubmit = e => {
      e.preventDefault();
      const form = new FormData(e.target);
      const items = phase === "pre" ? c.pre : c.post;
      const score = items.reduce((sum, q, i) => sum + (Number(form.get("q" + i)) === q.key ? 1 : 0), 0);
      if (phase === "pre") {
        draft.preScore = score;
        phase = "case";
        startSimForCase(c);
      } else {
        draft.postScore = score;
        phase = "reflection";
      }
      render();
    };
  }

  if (phase === "case") {
    updateSimDOM(c);
    startSimTimersAndECG(c);
    document.getElementById("toPost").onclick = () => {
      const val = document.getElementById("analysis").value.trim();
      if (!val) {
        Swal.fire({ icon: "warning", title: "กรุณาเขียนสรุป SBAR ก่อนไปทำ Post-test" });
        return;
      }
      draft.analysis = val;
      draft.simSummary = computeSimSummary(c);
      draft.simTimeline = (sim?.timeline || []).slice(0, 20);
      stopSimEngine();
      phase = "post";
      render();
    };
  }

  if (phase === "reflection") {
    document.getElementById("finish").onclick = () => {
      const val = document.getElementById("reflection").value.trim();
      if (!val) {
        Swal.fire({ icon: "warning", title: "กรุณาเขียนบันทึกการสะท้อนคิดก่อน" });
        return;
      }
      draft.reflection = val;
      draft.completedAt = new Date().toISOString();
      saveRecords([...readRecords(), draft]);
      confetti({ particleCount: 55, spread: 65, origin: { y: 0.6 } });
      phase = "done";
      render();
    };
  }
}

// ================= 4. แผงตรวจ Rubric สำหรับอาจารย์ =================
function renderAssess() {
  const records = readAssessRecords();
  app.innerHTML = `
    <div class="clay-card p-5 sm:p-6 space-y-4">
      <div class="border-b pb-2 flex items-center justify-between">
        <h2 class="text-base font-black text-slate-800 flex items-center gap-2">
          <span class="clay-icon-badge w-7 h-7 rounded-lg bg-cyan-100 text-xs">📝</span> Rubric ประเมินสำหรับอาจารย์นิเทศก์
        </h2>
        <span class="px-2.5 py-0.5 rounded-full bg-cyan-100 text-cyan-900 font-bold text-[10px]">PSF Evidence</span>
      </div>

      <div class="p-3.5 bg-cyan-50/60 rounded-2xl border border-cyan-100 space-y-1.5 text-xs">
        <label class="block font-black text-cyan-950">📂 นำเข้าไฟล์ผลงาน JSON ของนักศึกษา:</label>
        <input id="importFile" type="file" accept=".json,application/json" class="w-full text-xs file:mr-3 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-black file:bg-cyan-600 file:text-white hover:file:bg-cyan-700 cursor-pointer">
      </div>

      ${records.length ? `
        <div class="space-y-3 pt-2 text-xs">
          <div>
            <label for="record" class="block font-black text-slate-700 mb-1">เลือกผู้เรียนเพื่อประเมิน Rubric:</label>
            <select id="record" class="w-full border rounded-xl p-2.5 bg-slate-50 font-bold outline-none focus:border-cyan-500">
              <option value="">— เลือกรายการผลงาน —</option>
              ${records.map((r, i) => `<option value="${i}">${esc(r.code)} · ${esc(cases.find(c => c.id === r.caseId)?.title || r.caseId)} (Pre ${r.preScore} ➔ Post ${r.postScore} · Sim ${r.simSummary?.score100 ?? "-"}%)</option>`).join("")}
            </select>
          </div>
          <div id="rubricForm" class="space-y-3 pt-2"></div>
        </div>
      ` : `
        <div class="p-6 text-center text-slate-400 text-xs font-bold bg-slate-50 rounded-2xl">
          ยังไม่มีผลงานที่นำเข้า กรุณานำเข้าไฟล์ JSON ของนักศึกษาด้านบน
        </div>
      `}
    </div>
  `;

  const importFile = document.getElementById("importFile");
  if (importFile) {
    importFile.onchange = async e => {
      try {
        const file = e.target.files[0];
        if (!file) return;
        const data = JSON.parse(await file.text());
        if (!Array.isArray(data)) throw Error("รูปแบบไฟล์ไม่ถูกต้อง");
        const byCode = new Map(readAssessRecords().map(r => [r.code + ":" + r.caseId, r]));
        data.forEach(r => {
          const key = r.code + ":" + r.caseId;
          const prior = byCode.get(key);
          byCode.set(key, { ...r, rubric: prior?.rubric, feedback: prior?.feedback });
        });
        saveAssessRecords([...byCode.values()]);
        Swal.fire({ icon: "success", title: "นำเข้าผลงานสำเร็จ!", timer: 1200, showConfirmButton: false });
        renderAssess();
      } catch (err) {
        Swal.fire({ icon: "error", title: "นำเข้าไม่สำเร็จ", text: err.message });
      }
    };
  }

  const recordSel = document.getElementById("record");
  if (recordSel) {
    recordSel.onchange = e => {
      const idx = Number(e.target.value);
      const box = document.getElementById("rubricForm");
      if (e.target.value === "") { box.innerHTML = ""; return; }
      const r = records[idx];
      const simRes = r.simSummary || {};

      box.innerHTML = `
        <div class="p-3 bg-slate-50 rounded-2xl border border-slate-200 space-y-2 text-xs">
          <div class="flex flex-wrap gap-2 pb-1 border-b border-slate-200 font-bold text-[11px]">
            <span class="px-2 py-0.5 rounded bg-cyan-100 text-cyan-900">Sim Score: ${simRes.score100 ?? "-"}/100</span>
            <span class="px-2 py-0.5 rounded bg-amber-100 text-amber-900">เวลา: ${simRes.elapsed !== undefined ? formatClock(simRes.elapsed) : "-"}</span>
            <span class="px-2 py-0.5 rounded ${simRes.safetyErrors > 0 ? "bg-rose-100 text-rose-800" : "bg-emerald-100 text-emerald-800"}">Safety Errors: ${simRes.safetyErrors ?? 0}</span>
          </div>
          <div><strong class="text-slate-800">การคิดวิเคราะห์ SBAR:</strong><div class="mt-0.5 text-slate-700 whitespace-pre-wrap">${esc(r.analysis)}</div></div>
          <div><strong class="text-slate-800">บันทึกสะท้อนคิด (Reflection):</strong><div class="mt-0.5 text-slate-700 whitespace-pre-wrap">${esc(r.reflection)}</div></div>
        </div>

        <form id="grade" class="space-y-3">
          <div class="font-black text-xs text-slate-800">เกณฑ์ประเมิน Rubric (1 = ปรับปรุง, 2 = เริ่มทำได้, 3 = ได้ตามเกณฑ์, 4 = ดีเยี่ยม):</div>
          <div class="space-y-2">
            ${rubric.map((name, i) => `
              <div class="flex items-center justify-between p-2 rounded-xl bg-white border border-slate-200 text-xs">
                <span class="font-bold text-slate-700">${esc(name)}</span>
                <select required name="r${i}" class="border rounded-lg px-2 py-1 font-bold text-cyan-800 outline-none">
                  <option value="">เลือก</option>
                  ${[1, 2, 3, 4].map(n => `<option value="${n}" ${r.rubric?.[i] === n ? "selected" : ""}>${n} คะแนน</option>`).join("")}
                </select>
              </div>
            `).join("")}
          </div>

          <div>
            <label class="block font-black text-xs text-slate-700 mb-1">Feedback ชี้แนะจากอาจารย์:</label>
            <textarea name="feedback" rows="2" placeholder="ระบุสิ่งที่ทำได้ดี และข้อเสนอแนะในการตัดสินใจทางคลินิก..." class="w-full text-xs p-2.5 rounded-xl border border-slate-300 outline-none focus:border-cyan-500">${esc(r.feedback || "")}</textarea>
          </div>

          <button class="clay-pill-btn w-full py-2.5 bg-gradient-to-r from-cyan-600 to-teal-600 text-white font-black text-xs shadow-md" type="submit">
            💾 บันทึกผลประเมิน Rubric & Feedback
          </button>
        </form>
      `;

      document.getElementById("grade").onsubmit = event => {
        event.preventDefault();
        const f = new FormData(event.target);
        records[idx] = {
          ...r,
          rubric: rubric.map((_, i) => Number(f.get("r" + i))),
          feedback: String(f.get("feedback") || "").trim(),
          gradedAt: new Date().toISOString()
        };
        saveAssessRecords(records);
        Swal.fire({ icon: "success", title: "บันทึก Rubric สำเร็จ!", timer: 1200, showConfirmButton: false });
      };
    };
  }
}

// ================= 5. ระบบ Export ข้อมูลวิจัยและหลักฐาน PSF (.CSV) =================
function csvCell(value) {
  const s = String(value ?? "");
  return `"${s.replaceAll('"', '""')}"`;
}

function downloadFile(content, mime, name) {
  const url = URL.createObjectURL(new Blob([content], { type: mime }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function exportCsv(records, name) {
  const rows = [
    [
      "Participant_Code", "Case_ID",
      "Pre_Test_Score_2", "Post_Test_Score_2", "Gain_Score",
      "Sim_Clinical_Judgment_100", "Sim_Time_Sec", "Sim_Actions_Count", "Sim_Safety_Errors", "Sim_Stabilized",
      ...rubric.map((_, i) => `Rubric_Dim_${i + 1}_Score_4`),
      "Teacher_Feedback_Length", "CLO_Alignment"
    ],
    ...records.map(r => {
      const gain = (r.postScore !== undefined && r.preScore !== undefined) ? (r.postScore - r.preScore) : "";
      const fbLen = (r.feedback || "").length;
      const s = r.simSummary || {};
      return [
        r.code,
        r.caseId,
        r.preScore,
        r.postScore,
        gain,
        s.score100 !== undefined ? s.score100 : "",
        s.elapsed !== undefined ? s.elapsed : "",
        s.actionsCount !== undefined ? s.actionsCount : "",
        s.safetyErrors !== undefined ? s.safetyErrors : "",
        s.stabilized !== undefined ? (s.stabilized ? "YES" : "NO") : "",
        ...(r.rubric || Array(5).fill("")),
        fbLen,
        "CLO1_Critical_Decision_Making"
      ];
    })
  ];
  downloadFile("\ufeff" + rows.map(row => row.map(csvCell).join(",")).join("\r\n"), "text/csv;charset=utf-8", name);
}

function renderExport() {
  const own = readRecords();
  const imported = session?.isAdmin ? readAssessRecords() : [];

  app.innerHTML = `
    <div class="clay-card p-5 sm:p-6 space-y-4">
      <div class="border-b pb-2 flex items-center justify-between">
        <h2 class="text-base font-black text-slate-800 flex items-center gap-2">
          <span class="clay-icon-badge w-7 h-7 rounded-lg bg-emerald-100 text-xs">🔬</span> Export ข้อมูลวิจัยและหลักฐานการสอน (SoTL & PSF)
        </h2>
        <span class="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 font-bold text-[10px]">PDPA Compliant</span>
      </div>

      <p class="text-xs text-slate-600 font-medium leading-relaxed">
        ข้อมูลถูกเข้ารหัสแบบ <strong>Anonymized (รหัสสุ่ม ไม่มีชื่อหรือข้อมูลผู้ป่วยจริง)</strong> ประกอบด้วยคะแนน Pre/Post, Gain Score, คะแนนจำลองสถานการณ์ (Clinical Judgment Score), เวลาที่ใช้, Safety Errors และคะแนน Rubric 5 ด้าน พร้อมนำไปวิเคราะห์ใน SPSS/Excel ได้ทันที
      </p>

      <div class="p-3 bg-slate-50 rounded-2xl border border-slate-200 text-xs font-bold text-slate-700">
        ${session?.isAdmin
          ? `📊 ผลการเรียนของนักศึกษาที่นำเข้า: <span class="text-cyan-700 font-black text-sm">${imported.length}</span> รายการ | ผลทดลองของอาจารย์: <span class="text-slate-800 font-black text-sm">${own.length}</span> รายการ`
          : `📊 ผลการเรียนในเครื่องนี้ของคุณ: <span class="text-cyan-700 font-black text-sm">${own.length}</span> รายการ`}
      </div>

      <div class="flex flex-wrap gap-2 pt-2">
        ${session?.isAdmin ? `
          <button id="downloadStudents" class="clay-pill-btn px-4 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-700 text-white font-black text-xs shadow-md" ${imported.length ? "" : "disabled"}>
            📥 ดาวน์โหลด CSV ผลการเรียนนักศึกษา (สำหรับวิจัย/PSF)
          </button>
          <button id="downloadOwn" class="clay-pill-btn px-4 py-2.5 bg-white border border-slate-300 text-slate-700 font-bold text-xs shadow-xs" ${own.length ? "" : "disabled"}>
            ดาวน์โหลด CSV ผลทดสอบของอาจารย์
          </button>
        ` : `
          <button id="downloadOwn" class="clay-pill-btn px-4 py-2.5 bg-gradient-to-r from-cyan-600 to-teal-600 text-white font-black text-xs shadow-md" ${own.length ? "" : "disabled"}>
            📥 ดาวน์โหลด CSV ผลการเรียนของฉัน
          </button>
          <button id="submission" class="clay-pill-btn px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs shadow-md" ${own.length ? "" : "disabled"}>
            📤 ดาวน์โหลดไฟล์ผลงาน JSON ส่งให้อาจารย์
          </button>
        `}
      </div>
    </div>
  `;

  const studentsButton = document.getElementById("downloadStudents");
  if (studentsButton) {
    studentsButton.onclick = () => {
      exportCsv(imported, `NurseNote_ICU_Cases_Research_Data_${new Date().toISOString().slice(0, 10)}.csv`);
      Swal.fire({ icon: "success", title: "ดาวน์โหลด CSV สำหรับวิจัยสำเร็จ!", timer: 1400, showConfirmButton: false });
    };
  }

  const ownButton = document.getElementById("downloadOwn");
  if (ownButton) {
    ownButton.onclick = () => {
      exportCsv(own, session?.isAdmin ? "nursenote-icu-teacher-trial.csv" : "nursenote-icu-my-results.csv");
      Swal.fire({ icon: "success", title: "ดาวน์โหลด CSV สำเร็จ!", timer: 1400, showConfirmButton: false });
    };
  }

  const subBtn = document.getElementById("submission");
  if (subBtn) {
    subBtn.onclick = () => {
      downloadFile(JSON.stringify(own, null, 2), "application/json", `nursenote-icu-submission-${new Date().toISOString().slice(0, 10)}.json`);
      Swal.fire({ icon: "success", title: "ดาวน์โหลดไฟล์ส่งงาน JSON สำเร็จ!", text: "ส่งไฟล์นี้ให้อาจารย์เพื่อตรวจประเมิน Rubric", confirmButtonColor: "#4f46e5" });
    };
  }
}

function render() {
  if (view === "home") renderHome();
  else if (view === "assess") renderAssess();
  else renderExport();
}

if (session) render();
