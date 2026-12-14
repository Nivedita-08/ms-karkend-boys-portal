import { useCallback, useEffect, useState } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import BhimUpiModal from './components/BhimUpiModal';
import DbAuthModal from './components/DbAuthModal';
import Footer from './components/Footer';
import Header from './components/Header';
import ReceiptModal from './components/ReceiptModal';
import SecurityBar from './components/SecurityBar';
import ToastContainer from './components/ToastContainer';
import WaLogDrawer from './components/WaLogDrawer';
import {
  INITIAL_APPLICATIONS,
  INITIAL_ATTENDANCE,
  INITIAL_DEV_CHECKLIST,
  INITIAL_EXAM_CHECKLIST,
  INITIAL_FEES,
  INITIAL_LEAVE_REQUESTS,
  INITIAL_NOTICES,
  INITIAL_QUERIES,
  INITIAL_RESULTS,
  INITIAL_ROLLOUT_WEEKS,
  INITIAL_STUDENTS_DIRECTORY,
  INITIAL_TEACHERS,
  INITIAL_WA_AUTOMATION_RULES,
  INITIAL_WA_LOGS,
  ROLE_LABELS,
  ROLE_META,
} from './data/initialData';
import { isSupabaseConfigured } from './lib/supabase';
import AccountsOfficePage from './pages/AccountsOfficePage';
import AdmissionsPage from './pages/AdmissionsPage';
import AttendancePage from './pages/AttendancePage';
import FeesPage from './pages/FeesPage';
import NotFoundPage from './pages/NotFoundPage';
import NoticesPage from './pages/NoticesPage';
import OverviewPage from './pages/OverviewPage';
import QueriesPage from './pages/QueriesPage';
import ResultsPage from './pages/ResultsPage';
import RolloutPage from './pages/RolloutPage';
import StaffManagementPage from './pages/StaffManagementPage';
import WhatsAppAutomationPage from './pages/WhatsAppAutomationPage';
import {
  fetchPortalDataFromSupabase,
  insertAdmissionSupabase,
  insertChallanSupabase,
  insertLeaveRequestSupabase,
  insertNoticeSupabase,
  insertPortalQuerySupabase,
  insertStaffSupabase,
  insertWaLogSupabase,
  recordBhimFailureSupabase,
  recordBhimPaymentSupabase,
  removeStaffSupabase,
  signInStaffSupabase,
  signOutStaffSupabase,
  updateAdmissionStageSupabase,
  updateAttendanceSupabase,
  updateDevChecklistSupabase,
  updateExamChecklistSupabase,
  updateLeaveRequestSupabase,
  updatePortalQuerySupabase,
  updateRolloutWeekSupabase,
  updateWaRuleSupabase,
} from './services/portalApi';
import { buildBhimUpiUri, buildBhimWebhookPayload } from './utils/bhimUpi';

const STAGE_NAMES = ['Received', 'Documents verified', 'Interview date', 'Admitted'];
const STORAGE_KEY = 'msk_portal_state_v1';

function loadCachedState(key, fallback) {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed[key] ?? fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const { pathname } = useLocation();
  const [role, setRole] = useState('parent');
  const [dbConnected, setDbConnected] = useState(false);
  const [authUser, setAuthUser] = useState(null);
  const [staffProfile, setStaffProfile] = useState(null);
  const [dbModalOpen, setDbModalOpen] = useState(false);

  const [waLogs, setWaLogs] = useState(() => loadCachedState('waLogs', INITIAL_WA_LOGS));
  const [applications, setApplications] = useState(() =>
    loadCachedState('applications', INITIAL_APPLICATIONS)
  );
  const [fees, setFees] = useState(() => loadCachedState('fees', INITIAL_FEES));
  const [attendance, setAttendance] = useState(() =>
    loadCachedState('attendance', INITIAL_ATTENDANCE)
  );
  const [results] = useState(INITIAL_RESULTS);
  const [examChecklist, setExamChecklist] = useState(() =>
    loadCachedState('examChecklist', INITIAL_EXAM_CHECKLIST)
  );
  const [notices, setNotices] = useState(() => loadCachedState('notices', INITIAL_NOTICES));
  const [rolloutWeeks, setRolloutWeeks] = useState(() =>
    loadCachedState('rolloutWeeks', INITIAL_ROLLOUT_WEEKS)
  );
  const [devChecklist, setDevChecklist] = useState(() =>
    loadCachedState('devChecklist', INITIAL_DEV_CHECKLIST)
  );
  const [automationRules, setAutomationRules] = useState(() =>
    loadCachedState('automationRules', INITIAL_WA_AUTOMATION_RULES)
  );
  const [queries, setQueries] = useState(() => loadCachedState('queries', INITIAL_QUERIES));
  const [leaveRequests, setLeaveRequests] = useState(() =>
    loadCachedState('leaveRequests', INITIAL_LEAVE_REQUESTS)
  );
  const [staffList, setStaffList] = useState(() =>
    loadCachedState('staffList', INITIAL_TEACHERS)
  );
  const [students] = useState(INITIAL_STUDENTS_DIRECTORY);
  const [lastWebhook, setLastWebhook] = useState(null);

  const [waLogOpen, setWaLogOpen] = useState(false);
  const [bhimCheckoutFee, setBhimCheckoutFee] = useState(null);
  const [receiptFee, setReceiptFee] = useState(null);
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          waLogs,
          applications,
          fees,
          attendance,
          examChecklist,
          notices,
          rolloutWeeks,
          devChecklist,
          automationRules,
          queries,
          leaveRequests,
          staffList,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [
    waLogs,
    applications,
    fees,
    attendance,
    examChecklist,
    notices,
    rolloutWeeks,
    devChecklist,
    automationRules,
    queries,
    leaveRequests,
    staffList,
  ]);

  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const syncFromSupabase = useCallback(async () => {
    const data = await fetchPortalDataFromSupabase();
    setDbConnected(Boolean(data.connected));
    setAuthUser(data.user || null);
    setStaffProfile(data.staffProfile || null);
    if (data.notices?.length) setNotices(data.notices);
    if (data.applications?.length) setApplications(data.applications);
    if (data.fees?.length) setFees(data.fees);
    if (data.attendance?.length) setAttendance(data.attendance);
    if (data.waLogs?.length) setWaLogs(data.waLogs);
    if (data.automationRules?.length) setAutomationRules(data.automationRules);
    if (data.examChecklist?.length) setExamChecklist(data.examChecklist);
    if (data.rolloutWeeks?.length) setRolloutWeeks(data.rolloutWeeks);
    if (data.devChecklist?.length) setDevChecklist(data.devChecklist);
    if (data.queries?.length) setQueries(data.queries);
    if (data.leaveRequests?.length) setLeaveRequests(data.leaveRequests);
    if (data.staffList?.length) setStaffList(data.staffList);
  }, []);

  useEffect(() => {
    syncFromSupabase();
  }, [syncFromSupabase]);

  const persistToSupabase = useCallback(
    async (promise, label) => {
      if (!isSupabaseConfigured) return;
      try {
        const res = await promise;
        if (res?.error) {
          showToast(
            `${label} saved locally; Supabase sync blocked (${res.error.message}).`,
            'error'
          );
        }
      } catch (err) {
        showToast(
          `${label} saved locally; Supabase error (${err?.message || 'network'}).`,
          'error'
        );
      }
    },
    [showToast]
  );

  const addWaLog = useCallback(
    (channel, to, text) => {
      const time = new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });
      setWaLogs((prev) => [{ id: Date.now() + Math.random(), time, channel, to, text }, ...prev]);
      persistToSupabase(insertWaLogSupabase(time, channel, to, text), 'WhatsApp log');
    },
    [persistToSupabase]
  );

  const handleRoleChange = (nextRole) => {
    setRole(nextRole);
    showToast(`Switched to ${ROLE_LABELS[nextRole]}`);
  };

  const handleSignInStaff = async (email, password) => {
    const res = await signInStaffSupabase(email, password);
    if (!res.error) {
      await syncFromSupabase();
      showToast('Signed in to Supabase!');
      setDbModalOpen(false);
    }
    return res;
  };

  const handleSignOutStaff = async () => {
    await signOutStaffSupabase();
    await syncFromSupabase();
    showToast('Signed out of Supabase.');
  };

  const handleAddApplication = ({
    appNo,
    studentName,
    className,
    dob,
    parentName,
    mobile,
    email,
    prevSchool,
    birthCertName,
    photoName,
  }) => {
    const newApp = {
      appNo,
      studentName,
      className,
      dob: dob || null,
      parentName,
      mobile,
      email: email || '',
      prevSchool: prevSchool || '',
      birthCertName: birthCertName || '',
      photoName: photoName || '',
      stage: 0,
      interviewDate: 'To be scheduled',
    };
    setApplications((prev) => [newApp, ...prev]);
    persistToSupabase(insertAdmissionSupabase(newApp), 'Admission');

    const waMsg = `Namaste ${parentName}! ${studentName} ka admission form mil gaya hai. ${className} · Application No. ${appNo}. Status: mskarkendboys.in/status/${appNo}`;
    addWaLog('WhatsApp Utility', `${parentName} (${mobile})`, waMsg);
    showToast(`Application ${appNo} submitted & WhatsApp confirmation sent!`);
    return { appNo, waMsg };
  };

  const handleAdvanceStage = (appNo) => {
    const target = applications.find((a) => a.appNo === appNo);
    if (!target || target.stage >= 3) return;
    const nextStage = target.stage + 1;
    const nextInterview =
      nextStage === 2 && target.interviewDate === 'To be scheduled'
        ? '20 Dec 2026, 11:00 AM'
        : nextStage === 3
          ? 'Completed'
          : target.interviewDate;

    setApplications((prev) =>
      prev.map((a) =>
        a.appNo === appNo
          ? { ...a, stage: nextStage, interviewDate: nextInterview }
          : a
      )
    );
    persistToSupabase(
      updateAdmissionStageSupabase(appNo, nextStage, nextInterview),
      'Admission stage'
    );
    addWaLog(
      'WhatsApp Admission Update',
      `${target.parentName} (${target.mobile})`,
      `Update for ${target.studentName} (${target.appNo}): Stage updated to "${STAGE_NAMES[nextStage]}". — M S KARKEND BOYS`
    );
    showToast(`${appNo} moved to "${STAGE_NAMES[nextStage]}" & parent notified.`);
  };

  const handleConfirmBhimPayment = (feeId, { txId, utr, payerVpa, paymentMode }) => {
    const target = fees.find((f) => f.id === feeId);
    if (!target) return;
    const updatedFee = { ...target, status: 'Paid', txId, utr, paymentMode };
    const webhookPayload = buildBhimWebhookPayload(target, txId, utr, payerVpa);

    setFees((prev) => prev.map((f) => (f.id === feeId ? updatedFee : f)));
    setLastWebhook(webhookPayload);
    persistToSupabase(
      recordBhimPaymentSupabase(feeId, {
        txId,
        utr,
        payerVpa,
        paymentMode,
        amount: target.amount,
        payload: webhookPayload,
      }),
      'BHIM UPI payment'
    );
    addWaLog(
      'WhatsApp + Email Receipt',
      `Parent of ${target.student}`,
      `Payment confirmed via ${paymentMode} (${txId}, UTR: ${utr}) for ₹${target.amount.toLocaleString('en-IN')} (${target.quarter}). Official PDF Receipt attached.`
    );
    showToast(`BHIM UPI payment confirmed for ${target.student}! PDF receipt sent.`);
    setBhimCheckoutFee(null);
    setReceiptFee(updatedFee);
  };

  const handleFailBhimPayment = (feeId) => {
    const target = fees.find((f) => f.id === feeId);
    if (!target) return;
    const failurePayload = {
      event: 'upi.payment.failed',
      gateway: 'BHIM_UPI_NPCI_API_v2',
      feeId: target.id,
      student: target.student,
      amount: target.amount,
      reason: 'NPCI_TXN_TIMEOUT',
      timestamp: new Date().toISOString(),
    };
    setFees((prev) =>
      prev.map((f) =>
        f.id === feeId
          ? { ...f, status: 'Failed', txId: 'ERR-TIMEOUT', paymentMode: 'BHIM UPI Collect' }
          : f
      )
    );
    setLastWebhook(failurePayload);
    persistToSupabase(
      recordBhimFailureSupabase(feeId, target.amount, failurePayload),
      'BHIM failure log'
    );
    setBhimCheckoutFee(null);
    showToast(`BHIM UPI timeout recorded for ${target.student}. Marked Failed in Accounts.`, 'error');
  };

  const handleCreateChallan = ({
    student,
    className,
    parentName,
    parentPhone,
    quarter,
    amount,
    dueDate,
    sendWaNow,
  }) => {
    const id = 'FEE-' + Math.floor(200 + Math.random() * 799);
    const created = {
      id,
      student,
      className,
      parentName,
      parentPhone,
      quarter,
      amount,
      dueDate,
      status: 'Pending',
      txId: null,
      utr: null,
      paymentMode: null,
    };
    setFees((prev) => [created, ...prev]);
    persistToSupabase(insertChallanSupabase(created), 'Fee challan');

    if (sendWaNow) {
      const bhimUri = buildBhimUpiUri({
        amount,
        txnRef: id,
        note: `${id} ${student} ${quarter}`,
      });
      addWaLog(
        'WhatsApp BHIM Challan',
        `${parentName} (${parentPhone})`,
        `Namaste ${parentName}! Fee challan ${id} generated for ${student} (${className}, ${quarter}): ₹${amount.toLocaleString('en-IN')} due ${dueDate}. Pay via BHIM UPI: ${bhimUri}`
      );
      showToast(`Challan ${id} created & BHIM UPI link sent on WhatsApp!`);
    } else {
      showToast(`Fee challan ${id} added to Accounts ledger.`);
    }
  };

  const handleSendSingleReminder = (fee, bhimLink) => {
    addWaLog(
      'WhatsApp BHIM Reminder',
      `Parent of ${fee.student}${fee.parentPhone ? ` (${fee.parentPhone})` : ''}`,
      `Reminder (${fee.id}): ${fee.quarter} fee ₹${fee.amount.toLocaleString('en-IN')} due ${fee.dueDate}. Pay via BHIM UPI: ${bhimLink}`
    );
    showToast(`Sent BHIM UPI payment link to ${fee.student}'s parent.`);
  };

  const handleSendPendingReminders = () => {
    const pending = fees.filter((f) => f.status !== 'Paid');
    if (pending.length === 0) {
      showToast('No pending or failed fees right now!');
      return;
    }
    pending.forEach((f) => {
      const bhimLink = buildBhimUpiUri({
        amount: f.amount,
        txnRef: f.id,
        note: `${f.id} ${f.student} ${f.quarter}`,
      });
      addWaLog(
        'WhatsApp BHIM Reminder',
        `Parent of ${f.student}${f.parentPhone ? ` (${f.parentPhone})` : ''}`,
        `Reminder (${f.id}): ${f.quarter} fee ₹${f.amount.toLocaleString('en-IN')} due ${f.dueDate}. Pay instantly via BHIM UPI: ${bhimLink}`
      );
    });
    showToast(`Sent BHIM UPI payment reminders to ${pending.length} parent(s).`);
  };

  const handleToggleRule = (ruleId) => {
    const current = automationRules.find((r) => r.id === ruleId);
    const nextEnabled = current ? !current.enabled : true;
    setAutomationRules((prev) =>
      prev.map((r) => (r.id === ruleId ? { ...r, enabled: nextEnabled } : r))
    );
    persistToSupabase(updateWaRuleSupabase(ruleId, nextEnabled), 'WhatsApp rule');
    showToast('WhatsApp automation rule updated.');
  };

  const handleSendDirectBroadcast = ({
    audienceLabel,
    audienceType,
    category,
    subject,
    body,
    publishAsNotice,
  }) => {
    const channelLabel =
      category === 'payment'
        ? 'WhatsApp Direct BHIM Reminder'
        : category === 'notice'
          ? 'WhatsApp Official Notice'
          : 'WhatsApp Direct Info';

    addWaLog(channelLabel, audienceLabel, `${subject}: ${body}`);

    if (publishAsNotice) {
      const noticeAudience =
        audienceType === 'teachers_all'
          ? 'Staff'
          : audienceType === 'students_all'
            ? 'Class 5-A'
            : 'All Parents';
      const newNotice = {
        id: Date.now(),
        date: 'Today',
        audience: noticeAudience,
        title: subject,
        body,
        delivered: noticeAudience === 'All Parents' ? 614 : 42,
        read: 18,
        failed: 0,
        approvedByTwo: true,
      };
      setNotices((prev) => [newNotice, ...prev]);
      persistToSupabase(insertNoticeSupabase(newNotice), 'Broadcast notice');
    }
    showToast(`WhatsApp message dispatched to ${audienceLabel}!`);
  };

  const handleToggleAttendance = (roll, nextStatus) => {
    const current = attendance.find((s) => s.roll === roll);
    if (!current || current.status === nextStatus) return;

    if (current.status === 'A' && nextStatus === 'P' && current.alertSent) {
      addWaLog(
        'WhatsApp Correction',
        `Parent of ${current.name}`,
        `Update: ${current.name} has arrived late and is now marked Present (P). — M S KARKEND BOYS`
      );
      showToast(
        `Late arrival updated (A → P) and correction sent to ${current.name}'s parent.`
      );
    }

    setAttendance((prev) =>
      prev.map((s) => (s.roll === roll ? { ...s, status: nextStatus } : s))
    );
    persistToSupabase(updateAttendanceSupabase(roll, { status: nextStatus }), 'Attendance');
  };

  const handleSendAbsentAlerts = () => {
    const absentees = attendance.filter((s) => s.status === 'A');
    if (absentees.length === 0) {
      showToast('Zero absentees in Class 5-A today.');
      return;
    }
    setAttendance((prev) =>
      prev.map((s) => (s.status === 'A' ? { ...s, alertSent: true } : s))
    );
    absentees.forEach((st) => {
      persistToSupabase(updateAttendanceSupabase(st.roll, { alert_sent: true }), 'Absent alert');
      addWaLog(
        'WhatsApp Absent Alert',
        `Parent of ${st.name}`,
        `${st.name} aaj school nahi pahuncha/pahunchi (Class 5-A). Sab theek hai? Reply karein. — M S KARKEND BOYS`
      );
    });
    showToast(`10:00 AM absent alerts sent for ${absentees.length} student(s).`);
  };

  const handleSimulateReply = (roll, msg) => {
    setAttendance((prev) =>
      prev.map((s) => (s.roll === roll ? { ...s, parentReply: msg } : s))
    );
    persistToSupabase(updateAttendanceSupabase(roll, { parent_reply: msg }), 'Parent reply');
    showToast(`Parent reply "${msg}" visible to Class Teacher.`);
  };

  const handleToggleExamChecklist = (idx) => {
    const target = examChecklist[idx];
    const nextDone = target ? !target.done : true;
    setExamChecklist((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, done: nextDone } : item))
    );
    if (target) {
      persistToSupabase(updateExamChecklistSupabase(target.label, nextDone), 'Exam checklist');
    }
  };

  const handlePublishNotice = ({ title, audience, body, approvedByTwo }) => {
    if (audience === 'All Parents' && !approvedByTwo) {
      showToast('School-wide notices require Second Approver sign-off.', 'error');
      return false;
    }
    const newNotice = {
      id: Date.now(),
      date: 'Today',
      audience,
      title,
      body,
      delivered: audience === 'All Parents' ? 614 : 40,
      read: 12,
      failed: 2,
      approvedByTwo,
    };
    setNotices((prev) => [newNotice, ...prev]);
    persistToSupabase(insertNoticeSupabase(newNotice), 'Notice');
    addWaLog('WhatsApp Notice Broadcast', audience, body);
    showToast('Notice published to website & sent via WhatsApp!');
    return true;
  };

  const handleToggleWeek = (idx) => {
    const target = rolloutWeeks[idx];
    const nextDone = target ? !target.done : true;
    setRolloutWeeks((prev) =>
      prev.map((w, i) => (i === idx ? { ...w, done: nextDone } : w))
    );
    if (target) {
      persistToSupabase(updateRolloutWeekSupabase(target.week, nextDone), 'Rollout week');
    }
  };

  const handleToggleDevItem = (idx) => {
    const target = devChecklist[idx];
    const nextLive = target ? !target.live : true;
    setDevChecklist((prev) =>
      prev.map((d, i) => (i === idx ? { ...d, live: nextLive } : d))
    );
    if (target) {
      persistToSupabase(updateDevChecklistSupabase(target.sys, nextLive), 'Dev checklist');
    }
  };

  const handleRaiseQuery = (payload) => {
    const ticketNo = 'QRY-2026-' + Math.floor(2000 + Math.random() * 7999);
    const created = {
      ...payload,
      ticketNo,
      status: 'Open',
      resolutionNote: '',
      resolvedBy: '',
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setQueries((prev) => [created, ...prev]);
    persistToSupabase(insertPortalQuerySupabase(created), 'Query ticket');
    addWaLog(
      'WhatsApp Query Ticket',
      `${created.raisedByName} (${created.contactPhone})`,
      `Ticket ${ticketNo} received (${created.category}): "${created.subject}". Routed to ${created.targetRole}. — M S KARKEND BOYS`
    );
    showToast(`Query ${ticketNo} saved & WhatsApp confirmation sent!`);
    return created;
  };

  const handleUpdateQueryStatus = (ticketNo, status, resolutionNote) => {
    const resolvedBy = ROLE_META[role]?.name || 'School Staff';
    setQueries((prev) =>
      prev.map((q) =>
        q.ticketNo === ticketNo ? { ...q, status, resolutionNote, resolvedBy } : q
      )
    );
    persistToSupabase(
      updatePortalQuerySupabase(ticketNo, { status, resolutionNote, resolvedBy }),
      'Query update'
    );
    const target = queries.find((q) => q.ticketNo === ticketNo);
    if (target) {
      addWaLog(
        'WhatsApp Query Update',
        `${target.raisedByName} (${target.contactPhone || target.raisedByRole})`,
        `Update on Ticket ${ticketNo}: Status is now "${status}". Note: ${resolutionNote}`
      );
    }
    showToast(`Ticket ${ticketNo} marked "${status}"!`);
  };

  const handleSubmitLeave = (payload) => {
    const id = 'LEV-2026-' + Math.floor(200 + Math.random() * 799);
    const created = {
      ...payload,
      id,
      teacherApproved: false,
      teacherBy: '',
      adminApproved: false,
      adminBy: '',
      status: 'Pending Teacher & Admin Approval',
    };
    setLeaveRequests((prev) => [created, ...prev]);
    persistToSupabase(insertLeaveRequestSupabase(created), 'Leave request');
    addWaLog(
      'WhatsApp Leave Request',
      `${created.parentName} (${created.parentPhone})`,
      `Leave request ${id} received for ${created.studentName} (${created.fromDate} to ${created.toDate}). Pending mandatory Teacher & Admin approval.`
    );
    showToast(`Leave ${id} submitted! Teacher & Admin approval required.`);
  };

  const handleApproveLeaveTeacher = (leaveId) => {
    const target = leaveRequests.find((l) => l.id === leaveId);
    if (!target) return;
    const teacherBy = 'Class Teacher (2FA)';
    const bothDone = target.adminApproved;
    const status = bothDone
      ? 'Approved (Teacher + Admin Verified)'
      : 'Pending Admin Approval';

    setLeaveRequests((prev) =>
      prev.map((l) =>
        l.id === leaveId ? { ...l, teacherApproved: true, teacherBy, status } : l
      )
    );
    persistToSupabase(
      updateLeaveRequestSupabase(leaveId, {
        teacher_approved: true,
        teacher_by: teacherBy,
        status,
      }),
      'Teacher leave approval'
    );
    showToast(`Teacher approved ${leaveId}. Waiting for mandatory Admin approval.`);
  };

  const handleApproveLeaveAdmin = (leaveId) => {
    const target = leaveRequests.find((l) => l.id === leaveId);
    if (!target || !target.teacherApproved) {
      showToast('Mandatory Teacher approval is required before Admin approval.', 'error');
      return;
    }
    const adminBy = 'Admin / Principal (2FA)';
    const status = 'Approved (Teacher + Admin Verified)';

    setLeaveRequests((prev) =>
      prev.map((l) =>
        l.id === leaveId ? { ...l, adminApproved: true, adminBy, status } : l
      )
    );
    persistToSupabase(
      updateLeaveRequestSupabase(leaveId, {
        admin_approved: true,
        admin_by: adminBy,
        status,
      }),
      'Admin leave approval'
    );
    addWaLog(
      'WhatsApp Leave Approved',
      `${target.parentName} (${target.parentPhone})`,
      `Leave ${leaveId} for ${target.studentName} (${target.fromDate} to ${target.toDate}) is APPROVED by both Class Teacher and Principal. — M S KARKEND BOYS`
    );
    showToast(`Leave ${leaveId} approved by both Teacher & Admin! Parent notified.`);
  };

  const handleRejectLeave = (leaveId) => {
    const target = leaveRequests.find((l) => l.id === leaveId);
    if (!target) return;
    setLeaveRequests((prev) =>
      prev.map((l) => (l.id === leaveId ? { ...l, status: 'Rejected' } : l))
    );
    persistToSupabase(updateLeaveRequestSupabase(leaveId, { status: 'Rejected' }), 'Leave rejection');
    addWaLog(
      'WhatsApp Leave Update',
      `${target.parentName} (${target.parentPhone})`,
      `Leave ${leaveId} for ${target.studentName} was not approved (${ROLE_META[role]?.badge}). Contact school office for details.`
    );
    showToast(`Leave ${leaveId} rejected.`, 'error');
  };

  const handleAddStaff = (payload) => {
    const prefix =
      payload.staffRole === 'teacher' ? 'TCH' : payload.staffRole === 'accounts' ? 'ACC' : 'ADM';
    const id = `${prefix}-${Math.floor(10 + Math.random() * 89)}`;
    const created = { id, ...payload };
    setStaffList((prev) => [...prev, created]);
    persistToSupabase(insertStaffSupabase(created), 'Staff member');
    addWaLog(
      'WhatsApp Staff Onboarding',
      `${created.name} (${created.phone})`,
      `Welcome ${created.name}! Added to M S KARKEND BOYS portal as ${created.role} (${created.classAssigned}).`
    );
    showToast(`Staff member ${created.name} (${id}) added!`);
  };

  const handleRemoveStaff = (staffId) => {
    const target = staffList.find((s) => s.id === staffId);
    if (!target) return;
    setStaffList((prev) => prev.filter((s) => s.id !== staffId));
    persistToSupabase(removeStaffSupabase(staffId), 'Staff removal');
    showToast(`Removed ${target.name} (${staffId}) from staff directory.`);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <SecurityBar
        role={role}
        onRoleChange={handleRoleChange}
        dbConnected={dbConnected}
        onOpenDbModal={() => setDbModalOpen(true)}
      />

      <Header
        role={role}
        waLogCount={waLogs.length}
        onOpenWaLog={() => setWaLogOpen(true)}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        <Routes>
          <Route
            path="/"
            element={
              <OverviewPage
                role={role}
                notices={notices}
                applications={applications}
                fees={fees}
                attendance={attendance}
                examChecklist={examChecklist}
                rolloutWeeks={rolloutWeeks}
                onSendPendingReminders={handleSendPendingReminders}
              />
            }
          />
          <Route
            path="/staff"
            element={
              <StaffManagementPage
                role={role}
                onRoleChange={handleRoleChange}
                staffList={staffList}
                onAddStaff={handleAddStaff}
                onRemoveStaff={handleRemoveStaff}
              />
            }
          />
          <Route
            path="/accounts"
            element={
              <AccountsOfficePage
                role={role}
                onRoleChange={handleRoleChange}
                fees={fees}
                lastWebhook={lastWebhook}
                onOpenBhimCheckout={setBhimCheckoutFee}
                onViewReceipt={setReceiptFee}
                onCreateChallan={handleCreateChallan}
                onSendSingleReminder={handleSendSingleReminder}
                onSendPendingReminders={handleSendPendingReminders}
              />
            }
          />
          <Route
            path="/whatsapp"
            element={
              <WhatsAppAutomationPage
                role={role}
                onRoleChange={handleRoleChange}
                fees={fees}
                teachers={staffList}
                students={students}
                automationRules={automationRules}
                waLogs={waLogs}
                onToggleRule={handleToggleRule}
                onSendDirectBroadcast={handleSendDirectBroadcast}
                onSendPendingReminders={handleSendPendingReminders}
              />
            }
          />
          <Route
            path="/admissions"
            element={
              <AdmissionsPage
                role={role}
                onRoleChange={handleRoleChange}
                applications={applications}
                onAddApplication={handleAddApplication}
                onAdvanceStage={handleAdvanceStage}
              />
            }
          />
          <Route
            path="/fees"
            element={
              <FeesPage
                fees={fees}
                role={role}
                onRoleChange={handleRoleChange}
                onPayUpi={setBhimCheckoutFee}
                onViewReceipt={setReceiptFee}
                onSendPendingReminders={handleSendPendingReminders}
              />
            }
          />
          <Route
            path="/attendance"
            element={
              <AttendancePage
                role={role}
                onRoleChange={handleRoleChange}
                attendance={attendance}
                leaveRequests={leaveRequests}
                onToggleStatus={handleToggleAttendance}
                onSendAbsentAlerts={handleSendAbsentAlerts}
                onSimulateReply={handleSimulateReply}
                onSubmitLeave={handleSubmitLeave}
                onApproveLeaveTeacher={handleApproveLeaveTeacher}
                onApproveLeaveAdmin={handleApproveLeaveAdmin}
                onRejectLeave={handleRejectLeave}
              />
            }
          />
          <Route
            path="/results"
            element={
              <ResultsPage
                role={role}
                onRoleChange={handleRoleChange}
                results={results}
                examChecklist={examChecklist}
                onToggleChecklist={handleToggleExamChecklist}
              />
            }
          />
          <Route
            path="/notices"
            element={
              <NoticesPage
                role={role}
                notices={notices}
                onPublishNotice={handlePublishNotice}
              />
            }
          />
          <Route
            path="/queries"
            element={
              <QueriesPage
                role={role}
                queries={queries}
                onRaiseQuery={handleRaiseQuery}
                onUpdateQueryStatus={handleUpdateQueryStatus}
              />
            }
          />
          <Route
            path="/rollout"
            element={
              <RolloutPage
                role={role}
                onRoleChange={handleRoleChange}
                rolloutWeeks={rolloutWeeks}
                onToggleWeek={handleToggleWeek}
                devChecklist={devChecklist}
                onToggleDevItem={handleToggleDevItem}
              />
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>

      <Footer role={role} />

      <WaLogDrawer
        open={waLogOpen}
        onClose={() => setWaLogOpen(false)}
        logs={waLogs}
      />

      <BhimUpiModal
        fee={bhimCheckoutFee}
        onClose={() => setBhimCheckoutFee(null)}
        onConfirmPayment={handleConfirmBhimPayment}
        onFailPayment={handleFailBhimPayment}
      />

      <ReceiptModal
        fee={receiptFee}
        onClose={() => setReceiptFee(null)}
      />

      <DbAuthModal
        open={dbModalOpen}
        onClose={() => setDbModalOpen(false)}
        dbConnected={dbConnected}
        authUser={authUser}
        staffProfile={staffProfile}
        onSignIn={handleSignInStaff}
        onSignOut={handleSignOutStaff}
      />

      <ToastContainer toasts={toasts} />
    </div>
  );
}
