-- ============================================================================
-- M S KARKEND BOYS — Queries & Helpdesk System (Teacher, Student, Parent, Accounts, Admin)
-- ============================================================================

create table if not exists public.portal_queries (
  id bigint generated always as identity primary key,
  ticket_no text not null unique,
  raised_by_role text not null check (raised_by_role in ('student', 'parent', 'teacher', 'accounts', 'admin')),
  raised_by_name text not null,
  contact_phone text not null default '',
  class_or_dept text not null default '',
  target_role text not null default 'admin' check (target_role in ('teacher', 'accounts', 'admin')),
  category text not null,
  priority text not null default 'Normal' check (priority in ('Normal', 'High', 'Urgent')),
  subject text not null,
  description text not null,
  status text not null default 'Open' check (status in ('Open', 'In Progress', 'Resolved', 'Closed')),
  resolution_note text not null default '',
  resolved_by text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists portal_queries_ticket_idx on public.portal_queries (ticket_no);
create index if not exists portal_queries_raised_role_idx on public.portal_queries (raised_by_role);
create index if not exists portal_queries_target_role_idx on public.portal_queries (target_role);
create index if not exists portal_queries_status_idx on public.portal_queries (status);
create index if not exists portal_queries_created_idx on public.portal_queries (created_at desc);

alter table public.portal_queries enable row level security;

-- Any portal user (student, parent, teacher, accounts, admin) can raise a query in Open status
create policy "public_raise_portal_query"
  on public.portal_queries
  for insert
  to anon, authenticated
  with check (status = 'Open');

-- Authenticated staff (Teacher, Accounts, Admin) can read and manage queries
create policy "staff_manage_portal_queries"
  on public.portal_queries
  for all
  to authenticated
  using (private.has_staff_role(array['teacher', 'accounts', 'admin']))
  with check (private.has_staff_role(array['teacher', 'accounts', 'admin']));

-- Privacy-safe ticket lookup for Students & Parents by Ticket No
create or replace function public.track_portal_query(p_ticket_no text)
returns table (
  ticket_no text,
  raised_by_role text,
  raised_by_name text,
  class_or_dept text,
  target_role text,
  category text,
  priority text,
  subject text,
  description text,
  status text,
  resolution_note text,
  resolved_by text,
  created_at timestamptz
)
language sql
stable
security definer
set search_path = public
as $$
  select
    q.ticket_no,
    q.raised_by_role,
    q.raised_by_name,
    q.class_or_dept,
    q.target_role,
    q.category,
    q.priority,
    q.subject,
    q.description,
    q.status,
    q.resolution_note,
    q.resolved_by,
    q.created_at
  from public.portal_queries q
  where upper(q.ticket_no) = upper(trim(p_ticket_no))
  limit 1;
$$;

revoke all on function public.track_portal_query(text) from public;
grant execute on function public.track_portal_query(text) to anon, authenticated;

-- Seed initial queries across all 5 roles
insert into public.portal_queries (
  ticket_no, raised_by_role, raised_by_name, contact_phone, class_or_dept,
  target_role, category, priority, subject, description, status, resolution_note, resolved_by
) values
  (
    'QRY-2026-1001', 'parent', 'Rajesh Sharma', '9876543210', 'Class 5-A',
    'accounts', 'Fees / BHIM UPI', 'High',
    'Need BHIM UPI receipt copy for Q2 fee',
    'Paid Q2 tuition fee via UPI last week. Please resend PDF receipt on WhatsApp.',
    'Resolved', 'Resent signed PDF receipt on WhatsApp & Email.', 'Accounts Office'
  ),
  (
    'QRY-2026-1002', 'student', 'Aarav Sharma', '9876543210', 'Class 5-A',
    'teacher', 'Results / Marksheet', 'Normal',
    'Science practical marks clarification',
    'Kindly confirm if Science Exhibition project marks are included in Term 1.',
    'In Progress', 'Checking lab evaluation register with Class Teacher.', 'Sunita Mishra'
  ),
  (
    'QRY-2026-1003', 'teacher', 'Sunita Mishra', '9810011223', 'Class 5-A',
    'admin', 'Attendance & Alerts', 'Normal',
    'Update parent mobile number for Roll 5A-05',
    'Zoya Khan parent requested updating WhatsApp alert number to 9899001122.',
    'Open', '', ''
  ),
  (
    'QRY-2026-1004', 'accounts', 'Accounts Desk', '9810099887', 'Accounts Office',
    'admin', 'BHIM UPI Gateway', 'Urgent',
    'Verify failed BHIM UPI transaction FEE-104',
    'Rohan Das (Class 8-B) had a timeout error ERR-TIMEOUT; confirm whether retry link was sent.',
    'Open', '', ''
  ),
  (
    'QRY-2026-1005', 'admin', 'Principal Office', '9810000001', 'Administration',
    'teacher', 'Notices & PTM', 'High',
    'Confirm Term 1 PTM slot list for Class 5-A',
    'Please share the parent time-slot sheet before Friday 2:00 PM.',
    'Open', '', ''
  )
on conflict (ticket_no) do nothing;
