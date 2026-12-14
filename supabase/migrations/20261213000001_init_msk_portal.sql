-- ============================================================================
-- M S KARKEND BOYS — Smart School Website & Automation Portal
-- Supabase Postgres Schema, RLS Policies, Helper RPCs & Seed Data
-- ============================================================================

create schema if not exists private;

-- 1. Staff directory mapped to Supabase Auth users for RBAC
create table if not exists public.school_staff (
  id bigint generated always as identity primary key,
  user_id uuid unique references auth.users (id) on delete cascade,
  full_name text not null,
  staff_role text not null check (staff_role in ('teacher', 'accounts', 'admin')),
  designation text not null default '',
  phone text not null default '',
  class_assigned text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists school_staff_user_id_idx on public.school_staff (user_id);
create index if not exists school_staff_role_idx on public.school_staff (staff_role);

alter table public.school_staff enable row level security;

create policy "staff_read_own_profile"
  on public.school_staff
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

-- Private helper to verify authenticated staff role without exposing SECURITY DEFINER directly
create or replace function private.has_staff_role(allowed_roles text[])
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.school_staff s
    where s.user_id = (select auth.uid())
      and s.staff_role = any (allowed_roles)
  );
$$;

-- 2. Students & Teachers Directory
create table if not exists public.students (
  id bigint generated always as identity primary key,
  student_code text not null unique,
  roll_no text not null unique,
  name text not null,
  class_name text not null,
  parent_name text not null,
  parent_phone text not null,
  dob date,
  created_at timestamptz not null default now()
);

create index if not exists students_class_idx on public.students (class_name);
alter table public.students enable row level security;

create policy "staff_read_students"
  on public.students
  for select
  to authenticated
  using (private.has_staff_role(array['teacher', 'accounts', 'admin']));

create policy "admin_manage_students"
  on public.students
  for all
  to authenticated
  using (private.has_staff_role(array['admin']))
  with check (private.has_staff_role(array['admin']));

-- 3. Admissions
create table if not exists public.admissions (
  id bigint generated always as identity primary key,
  app_no text not null unique,
  student_name text not null,
  class_name text not null,
  dob date,
  parent_name text not null,
  mobile text not null,
  email text not null default '',
  prev_school text not null default '',
  birth_cert_name text not null default '',
  photo_name text not null default '',
  consent_data boolean not null default false,
  consent_wa boolean not null default true,
  stage smallint not null default 0 check (stage between 0 and 3),
  interview_date text not null default 'To be scheduled',
  created_at timestamptz not null default now()
);

create index if not exists admissions_app_no_idx on public.admissions (app_no);
create index if not exists admissions_created_at_idx on public.admissions (created_at desc);

alter table public.admissions enable row level security;

-- Public/parent can submit a new admission only at stage 0 with DPDP consent
create policy "public_submit_admission"
  on public.admissions
  for insert
  to anon, authenticated
  with check (consent_data = true and stage = 0);

create policy "office_select_admissions"
  on public.admissions
  for select
  to authenticated
  using (private.has_staff_role(array['accounts', 'admin']));

create policy "office_update_admissions"
  on public.admissions
  for update
  to authenticated
  using (private.has_staff_role(array['accounts', 'admin']))
  with check (private.has_staff_role(array['accounts', 'admin']));

-- Privacy-safe single-application lookup by application number
create or replace function public.track_admission(p_app_no text)
returns table (
  app_no text,
  student_name text,
  class_name text,
  parent_name text,
  stage smallint,
  interview_date text,
  created_at timestamptz
)
language sql
stable
security definer
set search_path = public
as $$
  select a.app_no, a.student_name, a.class_name, a.parent_name, a.stage, a.interview_date, a.created_at
  from public.admissions a
  where upper(a.app_no) = upper(trim(p_app_no))
  limit 1;
$$;

revoke all on function public.track_admission(text) from public;
grant execute on function public.track_admission(text) to anon, authenticated;

-- 4. Fees & BHIM UPI Transactions
create table if not exists public.fees (
  id bigint generated always as identity primary key,
  fee_code text not null unique,
  student_name text not null,
  class_name text not null,
  parent_name text not null default '',
  parent_phone text not null default '',
  quarter text not null,
  amount numeric(10, 2) not null check (amount > 0),
  due_date text not null,
  status text not null default 'Pending' check (status in ('Paid', 'Pending', 'Failed')),
  tx_id text,
  utr text,
  payment_mode text,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists fees_status_idx on public.fees (status);
create index if not exists fees_class_idx on public.fees (class_name);

alter table public.fees enable row level security;

create policy "office_manage_fees"
  on public.fees
  for all
  to authenticated
  using (private.has_staff_role(array['accounts', 'admin']))
  with check (private.has_staff_role(array['accounts', 'admin']));

create table if not exists public.bhim_webhooks (
  id bigint generated always as identity primary key,
  fee_code text not null,
  event_type text not null,
  txn_id text,
  utr text,
  payer_vpa text,
  amount numeric(10, 2) not null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists bhim_webhooks_fee_code_idx on public.bhim_webhooks (fee_code);

alter table public.bhim_webhooks enable row level security;

create policy "office_read_webhooks"
  on public.bhim_webhooks
  for select
  to authenticated
  using (private.has_staff_role(array['accounts', 'admin']));

create policy "office_insert_webhooks"
  on public.bhim_webhooks
  for insert
  to authenticated
  with check (private.has_staff_role(array['accounts', 'admin']));

-- 5. Daily Attendance
create table if not exists public.attendance (
  id bigint generated always as identity primary key,
  roll_no text not null,
  student_name text not null,
  class_name text not null default 'Class 5-A',
  attendance_date date not null default current_date,
  status text not null check (status in ('P', 'A')),
  alert_sent boolean not null default false,
  parent_reply text not null default '',
  updated_at timestamptz not null default now(),
  unique (roll_no, attendance_date)
);

create index if not exists attendance_date_class_idx on public.attendance (attendance_date, class_name);

alter table public.attendance enable row level security;

create policy "staff_manage_attendance"
  on public.attendance
  for all
  to authenticated
  using (private.has_staff_role(array['teacher', 'admin']))
  with check (private.has_staff_role(array['teacher', 'admin']));

-- 6. Results & Exam Release Checklist
create table if not exists public.results (
  id bigint generated always as identity primary key,
  roll_no text not null,
  dob date not null,
  student_name text not null,
  class_name text not null,
  term text not null,
  subjects jsonb not null default '[]'::jsonb,
  prev_years jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  unique (roll_no, term)
);

create index if not exists results_roll_dob_idx on public.results (roll_no, dob);

alter table public.results enable row level security;

create policy "staff_manage_results"
  on public.results
  for all
  to authenticated
  using (private.has_staff_role(array['teacher', 'admin']))
  with check (private.has_staff_role(array['teacher', 'admin']));

-- DOB-locked result lookup RPC (never exposes full results table to anon)
create or replace function public.lookup_student_result(p_roll text, p_dob date)
returns table (
  roll_no text,
  student_name text,
  class_name text,
  term text,
  subjects jsonb,
  prev_years jsonb
)
language sql
stable
security definer
set search_path = public
as $$
  select r.roll_no, r.student_name, r.class_name, r.term, r.subjects, r.prev_years
  from public.results r
  where r.roll_no = trim(p_roll)
    and r.dob = p_dob
  limit 1;
$$;

revoke all on function public.lookup_student_result(text, date) from public;
grant execute on function public.lookup_student_result(text, date) to anon, authenticated;

create table if not exists public.exam_checklist (
  id bigint generated always as identity primary key,
  label text not null unique,
  done boolean not null default false,
  sort_order int not null default 0
);

alter table public.exam_checklist enable row level security;

create policy "staff_manage_exam_checklist"
  on public.exam_checklist
  for all
  to authenticated
  using (private.has_staff_role(array['teacher', 'admin']))
  with check (private.has_staff_role(array['teacher', 'admin']));

-- 7. Notices & Circulars
create table if not exists public.notices (
  id bigint generated always as identity primary key,
  notice_date text not null,
  audience text not null,
  title text not null,
  body text not null,
  delivered int not null default 0,
  read_count int not null default 0,
  failed int not null default 0,
  approved_by_two boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists notices_audience_idx on public.notices (audience);
create index if not exists notices_created_at_idx on public.notices (created_at desc);

alter table public.notices enable row level security;

create policy "public_read_parent_notices"
  on public.notices
  for select
  to anon, authenticated
  using (audience <> 'Staff');

create policy "staff_read_all_notices"
  on public.notices
  for select
  to authenticated
  using (private.has_staff_role(array['teacher', 'accounts', 'admin']));

create policy "teacher_admin_insert_notices"
  on public.notices
  for insert
  to authenticated
  with check (
    (private.has_staff_role(array['admin']))
    or (private.has_staff_role(array['teacher']) and audience <> 'All Parents')
  );

-- 8. WhatsApp Logs & Automation Rules
create table if not exists public.wa_logs (
  id bigint generated always as identity primary key,
  time_label text not null,
  channel text not null,
  recipient text not null,
  message_text text not null,
  created_at timestamptz not null default now()
);

create index if not exists wa_logs_created_at_idx on public.wa_logs (created_at desc);

alter table public.wa_logs enable row level security;

create policy "staff_manage_wa_logs"
  on public.wa_logs
  for all
  to authenticated
  using (private.has_staff_role(array['teacher', 'accounts', 'admin']))
  with check (private.has_staff_role(array['teacher', 'accounts', 'admin']));

create table if not exists public.wa_automation_rules (
  id bigint generated always as identity primary key,
  rule_key text not null unique,
  name text not null,
  audience text not null,
  trigger_desc text not null,
  enabled boolean not null default true
);

alter table public.wa_automation_rules enable row level security;

create policy "admin_manage_wa_rules"
  on public.wa_automation_rules
  for all
  to authenticated
  using (private.has_staff_role(array['admin']))
  with check (private.has_staff_role(array['admin']));

-- 9. Rollout & Developer Verification Checklists
create table if not exists public.rollout_weeks (
  id bigint generated always as identity primary key,
  week_num int not null unique,
  task text not null,
  done boolean not null default false
);

alter table public.rollout_weeks enable row level security;

create policy "admin_manage_rollout_weeks"
  on public.rollout_weeks
  for all
  to authenticated
  using (private.has_staff_role(array['admin']))
  with check (private.has_staff_role(array['admin']));

create table if not exists public.dev_checklist (
  id bigint generated always as identity primary key,
  sys_name text not null unique,
  question text not null,
  live boolean not null default false,
  tested_by text not null default ''
);

alter table public.dev_checklist enable row level security;

create policy "admin_manage_dev_checklist"
  on public.dev_checklist
  for all
  to authenticated
  using (private.has_staff_role(array['admin']))
  with check (private.has_staff_role(array['admin']));

-- ============================================================================
-- Seed Data
-- ============================================================================

insert into public.students (student_code, roll_no, name, class_name, parent_name, parent_phone, dob) values
  ('STU-5A01', '5A-01', 'Aarav Sharma', 'Class 5-A', 'Rajesh Sharma', '9876543210', '2014-05-12'),
  ('STU-5A02', '5A-02', 'Diya Nair', 'Class 5-A', 'Suresh Nair', '9822334455', '2013-11-03'),
  ('STU-5A03', '5A-03', 'Kabir Verma', 'Class 5-A', 'Manoj Verma', '9833445566', '2014-08-20'),
  ('STU-8B01', '8B-01', 'Rohan Das', 'Class 8-B', 'Anil Das', '9844556677', '2011-03-15')
on conflict (student_code) do nothing;

insert into public.admissions (app_no, student_name, class_name, parent_name, mobile, email, consent_data, consent_wa, stage, interview_date) values
  ('MSK-2027-0231', 'Aarav Sharma', 'Class 5', 'Rajesh Sharma', '9876543210', 'rajesh@example.com', true, true, 2, '18 Dec 2026, 10:30 AM'),
  ('MSK-2027-0198', 'Ananya Gupta', 'Class 1', 'Meera Gupta', '9811223344', 'meera@example.com', true, true, 3, 'Completed')
on conflict (app_no) do nothing;

insert into public.fees (fee_code, student_name, class_name, parent_name, parent_phone, quarter, amount, due_date, status, tx_id, utr, payment_mode) values
  ('FEE-101', 'Aarav Sharma', 'Class 5-A', 'Rajesh Sharma', '9876543210', 'Q3 (Oct–Dec)', 12000.00, '10 Dec 2026', 'Pending', null, null, null),
  ('FEE-102', 'Diya Nair', 'Class 5-A', 'Suresh Nair', '9822334455', 'Q3 (Oct–Dec)', 12000.00, '10 Dec 2026', 'Paid', 'BHIM-88492011', '434812904411', 'BHIM UPI QR'),
  ('FEE-103', 'Kabir Verma', 'Class 5-A', 'Manoj Verma', '9833445566', 'Q3 (Oct–Dec)', 12000.00, '05 Dec 2026', 'Pending', null, null, null),
  ('FEE-104', 'Rohan Das', 'Class 8-B', 'Anil Das', '9844556677', 'Q3 (Oct–Dec)', 14500.00, '01 Dec 2026', 'Failed', 'ERR-TIMEOUT', null, 'BHIM UPI Collect')
on conflict (fee_code) do nothing;

insert into public.attendance (roll_no, student_name, class_name, attendance_date, status, alert_sent, parent_reply) values
  ('5A-01', 'Aarav Sharma', 'Class 5-A', current_date, 'P', false, ''),
  ('5A-02', 'Diya Nair', 'Class 5-A', current_date, 'P', false, ''),
  ('5A-03', 'Kabir Verma', 'Class 5-A', current_date, 'A', true, ''),
  ('5A-04', 'Ishaan Patel', 'Class 5-A', current_date, 'P', false, ''),
  ('5A-05', 'Zoya Khan', 'Class 5-A', current_date, 'A', false, '')
on conflict (roll_no, attendance_date) do nothing;

insert into public.results (roll_no, dob, student_name, class_name, term, subjects, prev_years) values
  (
    '1042',
    '2014-05-12',
    'Aarav Sharma',
    'Class 5-A',
    'Term 1 Assessment 2026–27',
    '[{"name":"English","max":100,"marks":88,"grade":"A"},{"name":"Mathematics","max":100,"marks":94,"grade":"A+"},{"name":"Science","max":100,"marks":91,"grade":"A+"},{"name":"Social Studies","max":100,"marks":84,"grade":"A"},{"name":"Hindi","max":100,"marks":86,"grade":"A"}]'::jsonb,
    '["Class 4 Final Report Card (90.4%)","Class 3 Final Report Card (88.2%)"]'::jsonb
  ),
  (
    '1088',
    '2013-11-03',
    'Diya Nair',
    'Class 6-B',
    'Term 1 Assessment 2026–27',
    '[{"name":"English","max":100,"marks":92,"grade":"A+"},{"name":"Mathematics","max":100,"marks":89,"grade":"A"},{"name":"Science","max":100,"marks":95,"grade":"A+"},{"name":"Social Studies","max":100,"marks":90,"grade":"A+"},{"name":"Hindi","max":100,"marks":87,"grade":"A"}]'::jsonb,
    '["Class 5 Final Report Card (91.8%)"]'::jsonb
  )
on conflict (roll_no, term) do nothing;

insert into public.exam_checklist (label, done, sort_order) values
  ('Marks imported and verified by two staff', true, 1),
  ('PDF layout approved', true, 2),
  ('Privacy check (DOB / OTP) on', true, 3),
  ('Parents notified on WhatsApp', false, 4)
on conflict (label) do nothing;

insert into public.notices (notice_date, audience, title, body, delivered, read_count, failed, approved_by_two) values
  ('08 Dec 2026', 'All Parents', 'Parent-Teacher Meeting (PTM) Schedule', 'Term 1 PTM will be held on Saturday, 13 Dec 2026 from 9:00 AM to 1:00 PM. Report cards are live on the Results tab.', 612, 584, 4, true),
  ('06 Dec 2026', 'Class 5-A', 'Science Exhibition Model Submission', 'Class 5-A students should bring their science project models by 11 Dec 2026.', 38, 36, 0, false),
  ('04 Dec 2026', 'Staff', '9:30 AM Attendance Marking Reminder', 'All class teachers must complete digital attendance by 9:30 AM so 10:00 AM automated parent alerts stay accurate.', 42, 42, 0, false);

insert into public.wa_logs (time_label, channel, recipient, message_text) values
  ('09:45 AM', 'WhatsApp Utility', 'Parent of Aarav (98765XXXXX)', 'Namaste Rajesh ji! Aarav Sharma ka admission form mil gaya hai. Class 5 · Application No. MSK-2027-0231. Status: Received → Documents Verified.'),
  ('10:00 AM', 'WhatsApp + Email', 'Class 6-B Parents', 'Reminder: Q3 Tuition Fee ₹14,500 due today. Pay via UPI: upi://pay?pa=mskarkendboys@sbi&am=14500. Instant PDF receipt on payment.'),
  ('10:02 AM', 'WhatsApp Alert', 'Parent of Kabir Verma', 'Kabir Verma aaj school nahi pahuncha (Class 5-A). Sab theek hai? Reply karein ("sick" / "leave"). — M S KARKEND BOYS');

insert into public.wa_automation_rules (rule_key, name, audience, trigger_desc, enabled) values
  ('rule-adm', 'Admission Confirmation & Tracker Link', 'Parents', 'Immediately on Admission Form submission', true),
  ('rule-fee', 'BHIM UPI Fee Reminder (Due -3 Days & Overdue)', 'Parents', 'Daily 10:00 AM batch for Pending / Failed fees', true),
  ('rule-att', '10:00 AM Absentee Safety Alert', 'Parents & Class Teacher', '30 mins after 9:30 AM digital roll call', true),
  ('rule-res', 'Exam Result & Report Card Live Alert', 'Parents & Students', 'When Exam Office marks checklist complete', false)
on conflict (rule_key) do nothing;

insert into public.rollout_weeks (week_num, task, done) values
  (1, 'Clean student + parent data; pick website/ERP, WhatsApp provider, gateway; write consent text', true),
  (2, 'Launch online admission + confirmation; train office staff', true),
  (3, 'Turn on fee reminders + UPI links + receipts; test with 10 parents first', false),
  (4, 'Attendance alerts, result page, notices; announce to all parents with a short how-to video', false)
on conflict (week_num) do nothing;

insert into public.dev_checklist (sys_name, question, live, tested_by) values
  ('Admission + confirmation', 'Admission submit karte hi parent ko WhatsApp confirmation aur application number jaata hai?', true, 'Office Head'),
  ('Fees + UPI + receipt', 'Fee payment ke baad receipt automatic jaati hai, aur accounts mein paid mark hota hai?', true, 'Accounts'),
  ('Attendance alert', 'Absent mark hote hi parent ko alert jaata hai, kis time pe?', true, 'Class Teacher'),
  ('Results + PDF', 'Result page pe roll number ke saath DOB/OTP check hai?', true, 'Exam Office'),
  ('Notices', 'Notice ek click mein sab parents tak, aur website ke Notices page pe bhi?', true, 'Principal')
on conflict (sys_name) do nothing;
