import PageHeader from '../components/PageHeader';
import RoleGuard from '../components/RoleGuard';
import WhatsAppAutomationTab from '../components/WhatsAppAutomationTab';

export default function WhatsAppAutomationPage({
  role,
  onRoleChange,
  fees,
  teachers,
  students,
  automationRules,
  waLogs,
  onToggleRule,
  onSendDirectBroadcast,
  onSendPendingReminders,
}) {
  return (
    <div className="space-y-4">
      <PageHeader
        role={role}
        title="WhatsApp Automation"
        subtitle="Admin Direct Messaging, Notices & BHIM UPI Reminders"
      />
      <RoleGuard
        role={role}
        requiredRoles={['admin']}
        pageTitle="WhatsApp Automation"
        onRoleChange={onRoleChange}
      >
        <WhatsAppAutomationTab
          fees={fees}
          teachers={teachers}
          students={students}
          automationRules={automationRules}
          waLogs={waLogs}
          onToggleRule={onToggleRule}
          onSendDirectBroadcast={onSendDirectBroadcast}
          onSendPendingReminders={onSendPendingReminders}
        />
      </RoleGuard>
    </div>
  );
}
