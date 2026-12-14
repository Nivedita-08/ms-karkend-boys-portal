import AttendanceTab from '../components/AttendanceTab';
import PageHeader from '../components/PageHeader';
import RoleGuard from '../components/RoleGuard';

export default function AttendancePage({
  role,
  onRoleChange,
  attendance,
  leaveRequests,
  onToggleStatus,
  onSendAbsentAlerts,
  onSimulateReply,
  onSubmitLeave,
  onApproveLeaveTeacher,
  onApproveLeaveAdmin,
  onRejectLeave,
}) {
  return (
    <div className="space-y-4">
      <PageHeader
        role={role}
        title="3 · Attendance & Leave"
        subtitle="9:30 AM Roll Call & Mandatory Teacher + Admin Leave Approval"
      />
      <RoleGuard
        role={role}
        requiredRoles={['parent', 'teacher', 'admin']}
        pageTitle="3 · Attendance & Leave"
        onRoleChange={onRoleChange}
      >
        <AttendanceTab
          role={role}
          attendance={attendance}
          leaveRequests={leaveRequests}
          onToggleStatus={onToggleStatus}
          onSendAbsentAlerts={onSendAbsentAlerts}
          onSimulateReply={onSimulateReply}
          onSubmitLeave={onSubmitLeave}
          onApproveLeaveTeacher={onApproveLeaveTeacher}
          onApproveLeaveAdmin={onApproveLeaveAdmin}
          onRejectLeave={onRejectLeave}
        />
      </RoleGuard>
    </div>
  );
}
