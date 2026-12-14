import { isSupabaseConfigured, supabase } from '../lib/supabase';

export async function fetchPortalDataFromSupabase() {
  if (!isSupabaseConfigured || !supabase) {
    return { connected: false, user: null, staffProfile: null };
  }

  try {
    const { data: sessionData } = await supabase.auth.getSession();
    const user = sessionData?.session?.user || null;

    let staffProfile = null;
    if (user) {
      const { data: staffRow } = await supabase
        .from('school_staff')
        .select('full_name, staff_role, designation, class_assigned')
        .eq('user_id', user.id)
        .maybeSingle();
      staffProfile = staffRow || null;
    }

    const { data: noticesRows, error: noticesErr } = await supabase
      .from('notices')
      .select('id, notice_date, audience, title, body, delivered, read_count, failed, approved_by_two')
      .order('created_at', { ascending: false });

    const payload = {
      connected: !noticesErr,
      user,
      staffProfile,
      notices: noticesRows
        ? noticesRows.map((n) => ({
            id: n.id,
            date: n.notice_date,
            audience: n.audience,
            title: n.title,
            body: n.body,
            delivered: n.delivered,
            read: n.read_count,
            failed: n.failed,
            approvedByTwo: n.approved_by_two,
          }))
        : null,
    };

    if (staffProfile) {
      const [admRes, feeRes, attRes, waRes, rulesRes, examRes, weekRes, devRes, qryRes, levRes, stfRes] =
        await Promise.all([
          supabase.from('admissions').select('*').order('created_at', { ascending: false }),
          supabase.from('fees').select('*').order('created_at', { ascending: false }),
          supabase.from('attendance').select('*').order('roll_no', { ascending: true }),
          supabase.from('wa_logs').select('*').order('created_at', { ascending: false }),
          supabase.from('wa_automation_rules').select('*').order('id', { ascending: true }),
          supabase.from('exam_checklist').select('*').order('sort_order', { ascending: true }),
          supabase.from('rollout_weeks').select('*').order('week_num', { ascending: true }),
          supabase.from('dev_checklist').select('*').order('id', { ascending: true }),
          supabase.from('portal_queries').select('*').order('created_at', { ascending: false }),
          supabase.from('leave_requests').select('*').order('created_at', { ascending: false }),
          supabase.from('staff_directory').select('*').order('created_at', { ascending: true }),
        ]);

      if (admRes.data) {
        payload.applications = admRes.data.map((a) => ({
          appNo: a.app_no,
          studentName: a.student_name,
          className: a.class_name,
          parentName: a.parent_name,
          mobile: a.mobile,
          stage: a.stage,
          interviewDate: a.interview_date,
        }));
      }
      if (feeRes.data) {
        payload.fees = feeRes.data.map((f) => ({
          id: f.fee_code,
          student: f.student_name,
          className: f.class_name,
          parentName: f.parent_name,
          parentPhone: f.parent_phone,
          quarter: f.quarter,
          amount: Number(f.amount),
          dueDate: f.due_date,
          status: f.status,
          txId: f.tx_id,
          utr: f.utr,
          paymentMode: f.payment_mode,
        }));
      }
      if (attRes.data) {
        payload.attendance = attRes.data.map((a) => ({
          roll: a.roll_no,
          name: a.student_name,
          status: a.status,
          alertSent: a.alert_sent,
          parentReply: a.parent_reply,
        }));
      }
      if (waRes.data) {
        payload.waLogs = waRes.data.map((w) => ({
          id: w.id,
          time: w.time_label,
          channel: w.channel,
          to: w.recipient,
          text: w.message_text,
        }));
      }
      if (rulesRes.data) {
        payload.automationRules = rulesRes.data.map((r) => ({
          id: r.rule_key,
          name: r.name,
          audience: r.audience,
          trigger: r.trigger_desc,
          enabled: r.enabled,
        }));
      }
      if (examRes.data) {
        payload.examChecklist = examRes.data.map((e) => ({
          label: e.label,
          done: e.done,
        }));
      }
      if (weekRes.data) {
        payload.rolloutWeeks = weekRes.data.map((w) => ({
          week: w.week_num,
          task: w.task,
          done: w.done,
        }));
      }
      if (devRes.data) {
        payload.devChecklist = devRes.data.map((d) => ({
          sys: d.sys_name,
          q: d.question,
          live: d.live,
          testedBy: d.tested_by,
        }));
      }
      if (qryRes.data) {
        payload.queries = qryRes.data.map((q) => ({
          ticketNo: q.ticket_no,
          raisedByRole: q.raised_by_role,
          raisedByName: q.raised_by_name,
          contactPhone: q.contact_phone,
          classOrDept: q.class_or_dept,
          targetRole: q.target_role,
          category: q.category,
          priority: q.priority,
          subject: q.subject,
          description: q.description,
          status: q.status,
          resolutionNote: q.resolution_note,
          resolvedBy: q.resolved_by,
          createdAt: new Date(q.created_at).toLocaleString(),
        }));
      }
      if (levRes.data) {
        payload.leaveRequests = levRes.data.map((l) => ({
          id: l.leave_code,
          studentName: l.student_name,
          className: l.class_name,
          parentName: l.parent_name,
          parentPhone: l.parent_phone,
          fromDate: l.from_date,
          toDate: l.to_date,
          reason: l.reason,
          teacherApproved: l.teacher_approved,
          teacherBy: l.teacher_by,
          adminApproved: l.admin_approved,
          adminBy: l.admin_by,
          status: l.status,
        }));
      }
      if (stfRes.data) {
        payload.staffList = stfRes.data.map((s) => ({
          id: s.staff_code,
          name: s.full_name,
          staffRole: s.staff_role,
          role: s.designation,
          classAssigned: s.class_assigned,
          phone: s.phone,
          email: s.email,
        }));
      }
    }

    return payload;
  } catch (err) {
    console.warn('Supabase sync fallback to local state:', err?.message || err);
    return { connected: false, user: null, staffProfile: null };
  }
}

export async function signInStaffSupabase(email, password) {
  if (!isSupabaseConfigured || !supabase) {
    return { error: { message: 'Supabase .env is not configured yet.' } };
  }
  return supabase.auth.signInWithPassword({ email, password });
}

export async function signOutStaffSupabase() {
  if (!isSupabaseConfigured || !supabase) return;
  await supabase.auth.signOut();
}

export async function insertAdmissionSupabase(record) {
  if (!isSupabaseConfigured || !supabase) return { error: null };
  return supabase.from('admissions').insert({
    app_no: record.appNo,
    student_name: record.studentName,
    class_name: record.className,
    dob: record.dob || null,
    parent_name: record.parentName,
    mobile: record.mobile,
    email: record.email || '',
    prev_school: record.prevSchool || '',
    birth_cert_name: record.birthCertName || '',
    photo_name: record.photoName || '',
    consent_data: true,
    consent_wa: true,
    stage: 0,
    interview_date: record.interviewDate || 'To be scheduled',
  });
}

export async function updateAdmissionStageSupabase(appNo, stage, interviewDate) {
  if (!isSupabaseConfigured || !supabase) return { error: null };
  return supabase
    .from('admissions')
    .update({ stage, interview_date: interviewDate })
    .eq('app_no', appNo);
}

export async function trackAdmissionSupabase(appNo) {
  if (!isSupabaseConfigured || !supabase) return null;
  const { data, error } = await supabase.rpc('track_admission', { p_app_no: appNo });
  if (error || !data || data.length === 0) return null;
  const row = data[0];
  return {
    appNo: row.app_no,
    studentName: row.student_name,
    className: row.class_name,
    parentName: row.parent_name,
    stage: row.stage,
    interviewDate: row.interview_date,
  };
}

export async function lookupResultSupabase(roll, dob) {
  if (!isSupabaseConfigured || !supabase) return null;
  const { data, error } = await supabase.rpc('lookup_student_result', {
    p_roll: roll,
    p_dob: dob,
  });
  if (error || !data || data.length === 0) return null;
  const row = data[0];
  return {
    roll: row.roll_no,
    name: row.student_name,
    className: row.class_name,
    term: row.term,
    subjects: row.subjects,
    prevYears: row.prev_years,
  };
}

export async function insertChallanSupabase(fee) {
  if (!isSupabaseConfigured || !supabase) return { error: null };
  return supabase.from('fees').insert({
    fee_code: fee.id,
    student_name: fee.student,
    class_name: fee.className,
    parent_name: fee.parentName,
    parent_phone: fee.parentPhone,
    quarter: fee.quarter,
    amount: fee.amount,
    due_date: fee.dueDate,
    status: 'Pending',
  });
}

export async function recordBhimPaymentSupabase(
  feeCode,
  { txId, utr, payerVpa, paymentMode, amount, payload }
) {
  if (!isSupabaseConfigured || !supabase) return { error: null };
  const [feeRes, hookRes] = await Promise.all([
    supabase
      .from('fees')
      .update({
        status: 'Paid',
        tx_id: txId,
        utr,
        payment_mode: paymentMode,
        paid_at: new Date().toISOString(),
      })
      .eq('fee_code', feeCode),
    supabase.from('bhim_webhooks').insert({
      fee_code: feeCode,
      event_type: 'upi.payment.captured',
      txn_id: txId,
      utr,
      payer_vpa: payerVpa,
      amount,
      payload,
    }),
  ]);
  return { error: feeRes.error || hookRes.error || null };
}

export async function recordBhimFailureSupabase(feeCode, amount, payload) {
  if (!isSupabaseConfigured || !supabase) return { error: null };
  const [feeRes, hookRes] = await Promise.all([
    supabase
      .from('fees')
      .update({
        status: 'Failed',
        tx_id: 'ERR-TIMEOUT',
        payment_mode: 'BHIM UPI Collect',
      })
      .eq('fee_code', feeCode),
    supabase.from('bhim_webhooks').insert({
      fee_code: feeCode,
      event_type: 'upi.payment.failed',
      txn_id: 'ERR-TIMEOUT',
      amount,
      payload,
    }),
  ]);
  return { error: feeRes.error || hookRes.error || null };
}

export async function updateAttendanceSupabase(rollNo, fields) {
  if (!isSupabaseConfigured || !supabase) return { error: null };
  return supabase
    .from('attendance')
    .update({ ...fields, updated_at: new Date().toISOString() })
    .eq('roll_no', rollNo);
}

export async function updateExamChecklistSupabase(label, done) {
  if (!isSupabaseConfigured || !supabase) return { error: null };
  return supabase.from('exam_checklist').update({ done }).eq('label', label);
}

export async function updateWaRuleSupabase(ruleKey, enabled) {
  if (!isSupabaseConfigured || !supabase) return { error: null };
  return supabase.from('wa_automation_rules').update({ enabled }).eq('rule_key', ruleKey);
}

export async function updateRolloutWeekSupabase(weekNum, done) {
  if (!isSupabaseConfigured || !supabase) return { error: null };
  return supabase.from('rollout_weeks').update({ done }).eq('week_num', weekNum);
}

export async function updateDevChecklistSupabase(sysName, live) {
  if (!isSupabaseConfigured || !supabase) return { error: null };
  return supabase.from('dev_checklist').update({ live }).eq('sys_name', sysName);
}

export async function insertWaLogSupabase(time, channel, to, text) {
  if (!isSupabaseConfigured || !supabase) return { error: null };
  return supabase.from('wa_logs').insert({
    time_label: time,
    channel,
    recipient: to,
    message_text: text,
  });
}

export async function insertNoticeSupabase(notice) {
  if (!isSupabaseConfigured || !supabase) return { error: null };
  return supabase.from('notices').insert({
    notice_date: notice.date,
    audience: notice.audience,
    title: notice.title,
    body: notice.body,
    delivered: notice.delivered,
    read_count: notice.read,
    failed: notice.failed,
    approved_by_two: notice.approvedByTwo,
  });
}

export async function insertPortalQuerySupabase(query) {
  if (!isSupabaseConfigured || !supabase) return { error: null };
  return supabase.from('portal_queries').insert({
    ticket_no: query.ticketNo,
    raised_by_role: query.raisedByRole,
    raised_by_name: query.raisedByName,
    contact_phone: query.contactPhone,
    class_or_dept: query.classOrDept,
    target_role: query.targetRole,
    category: query.category,
    priority: query.priority,
    subject: query.subject,
    description: query.description,
    status: 'Open',
  });
}

export async function trackPortalQuerySupabase(ticketNo) {
  if (!isSupabaseConfigured || !supabase) return null;
  const { data, error } = await supabase.rpc('track_portal_query', {
    p_ticket_no: ticketNo,
  });
  if (error || !data || data.length === 0) return null;
  const q = data[0];
  return {
    ticketNo: q.ticket_no,
    raisedByRole: q.raised_by_role,
    raisedByName: q.raised_by_name,
    classOrDept: q.class_or_dept,
    targetRole: q.target_role,
    category: q.category,
    priority: q.priority,
    subject: q.subject,
    description: q.description,
    status: q.status,
    resolutionNote: q.resolution_note,
    resolvedBy: q.resolved_by,
    createdAt: new Date(q.created_at).toLocaleString(),
  };
}

export async function updatePortalQuerySupabase(ticketNo, { status, resolutionNote, resolvedBy }) {
  if (!isSupabaseConfigured || !supabase) return { error: null };
  return supabase
    .from('portal_queries')
    .update({
      status,
      resolution_note: resolutionNote,
      resolved_by: resolvedBy,
      updated_at: new Date().toISOString(),
    })
    .eq('ticket_no', ticketNo);
}

export async function insertLeaveRequestSupabase(leave) {
  if (!isSupabaseConfigured || !supabase) return { error: null };
  return supabase.from('leave_requests').insert({
    leave_code: leave.id,
    student_name: leave.studentName,
    class_name: leave.className,
    parent_name: leave.parentName,
    parent_phone: leave.parentPhone,
    from_date: leave.fromDate,
    to_date: leave.toDate,
    reason: leave.reason,
    teacher_approved: false,
    admin_approved: false,
    status: 'Pending Teacher & Admin Approval',
  });
}

export async function updateLeaveRequestSupabase(leaveCode, fields) {
  if (!isSupabaseConfigured || !supabase) return { error: null };
  return supabase
    .from('leave_requests')
    .update({ ...fields, updated_at: new Date().toISOString() })
    .eq('leave_code', leaveCode);
}

export async function insertStaffSupabase(staff) {
  if (!isSupabaseConfigured || !supabase) return { error: null };
  return supabase.from('staff_directory').insert({
    staff_code: staff.id,
    full_name: staff.name,
    staff_role: staff.staffRole,
    designation: staff.role,
    class_assigned: staff.classAssigned,
    phone: staff.phone,
    email: staff.email,
  });
}

export async function removeStaffSupabase(staffCode) {
  if (!isSupabaseConfigured || !supabase) return { error: null };
  return supabase.from('staff_directory').delete().eq('staff_code', staffCode);
}
