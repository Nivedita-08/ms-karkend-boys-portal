-- ============================================================================
-- M S KARKEND BOYS — Mandatory Dual-Approval Leave Requests & Admin Staff Directory
-- ============================================================================

-- 1. Leave Requests (Teacher + Admin mandatory approval)
create table if not exists public.leave_requests (
  id bigint generated always as identity primary key,
  leave_code text not null unique,
  student_name text not null,
  class_name text not null,
  parent_name text not null,
  parent_phone text not null,
  from_date date not null,
  to_date date not null,
  reason text not null,
  teacher_approved boolean not null default false,
  teacher_by text not null default '',
  admin_approved boolean not null default false,
  admin_by text not null default '',
  status text not null default 'Pending Teacher & Admin Approval' check (
    status in (
      'Pending Teacher & Admin Approval',
      'Pending Admin Approval',
      'Approved (Teacher + Admin Verified)',
      'Rejected'
    )
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists leave_requests_status_idx on public.leave_requests (status);
create index if not exists leave_requests_created_idx on public.leave_requests (created_at desc);

alter table public.leave_requests enable row level security;

create policy "public_submit_leave_request"
  on public.leave_requests
  for insert
  to anon, authenticated
  with check (
    teacher_approved = false
    and admin_approved = false
    and status = 'Pending Teacher & Admin Approval'
  );

create policy "teacher_admin_manage_leave_requests"
  on public.leave_requests
  for all
  to authenticated
  using (private.has_staff_role(array['teacher', 'admin']))
  with check (
    (private.has_staff_role(array['teacher']) and admin_approved = false)
    or (
      private.has_staff_role(array['admin'])
      and (
        status = 'Rejected'
        or (admin_approved = true and teacher_approved = true)
        or admin_approved = false
      )
    )
  );

-- 2. Admin-managed Staff Directory (supports Add & Remove Staff without requiring Auth user first)
create table if not exists public.staff_directory (
  id bigint generated always as identity primary key,
  staff_code text not null unique,
  full_name text not null,
  staff_role text not null check (staff_role in ('teacher', 'accounts', 'admin')),
  designation text not null,
  class_assigned text not null default '',
  phone text not null,
  email text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists staff_directory_role_idx on public.staff_directory (staff_role);

alter table public.staff_directory enable row level security;

create policy "staff_read_directory"
  on public.staff_directory
  for select
  to authenticated
  using (private.has_staff_role(array['teacher', 'accounts', 'admin']));

create policy "admin_manage_staff_directory"
  on public.staff_directory
  for all
  to authenticated
  using (private.has_staff_role(array['admin']))
  with check (private.has_staff_role(array['admin']));

-- Seed initial Staff & Leave Requests
insert into public.staff_directory (staff_code, full_name, staff_role, designation, class_assigned, phone, email) values
  ('TCH-01', 'Sunita Mishra', 'teacher', 'Class 5-A Teacher', 'Class 5-A', '9810011223', 'sunita.mishra@mskarkendboys.in'),
  ('TCH-02', 'Vikram Singh', 'teacher', 'Mathematics & Exam In-charge', 'Class 8', '9810044556', 'vikram.singh@mskarkendboys.in'),
  ('TCH-03', 'Farhan Ahmad', 'teacher', 'Science & Class 8-B Teacher', 'Class 8', '9810077889', 'farhan.ahmad@mskarkendboys.in'),
  ('STF-04', 'Ramesh Verma', 'accounts', 'Senior Accounts Officer', 'Accounts Office', '9810099887', 'accounts@mskarkendboys.in')
on conflict (staff_code) do nothing;

insert into public.leave_requests (
  leave_code, student_name, class_name, parent_name, parent_phone,
  from_date, to_date, reason, teacher_approved, teacher_by, admin_approved, admin_by, status
) values
  (
    'LEV-2026-101', 'Kabir Verma', 'Class 5-A', 'Manoj Verma', '9833445566',
    '2026-12-14', '2026-12-15', 'High fever and doctor rest advised',
    true, 'Sunita Mishra', false, '', 'Pending Admin Approval'
  ),
  (
    'LEV-2026-102', 'Zoya Khan', 'Class 5-A', 'Imran Khan', '9899001122',
    '2026-12-16', '2026-12-17', 'Family wedding out of town',
    false, '', false, '', 'Pending Teacher & Admin Approval'
  )
on conflict (leave_code) do nothing;
