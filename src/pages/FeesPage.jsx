import FeesTab from '../components/FeesTab';
import PageHeader from '../components/PageHeader';
import RoleGuard from '../components/RoleGuard';

export default function FeesPage({
  fees,
  role,
  onRoleChange,
  onPayUpi,
  onViewReceipt,
  onSendPendingReminders,
}) {
  return (
    <div className="space-y-4">
      <PageHeader
        role={role}
        title="2 · Fees & UPI"
        subtitle="UPI Payment Links, PDF Receipts & Accounts Report"
      />
      <RoleGuard
        role={role}
        requiredRoles={['parent', 'accounts', 'admin']}
        pageTitle="2 · Fees & UPI"
        onRoleChange={onRoleChange}
      >
        <FeesTab
          fees={fees}
          role={role}
          onPayUpi={onPayUpi}
          onViewReceipt={onViewReceipt}
          onSendPendingReminders={onSendPendingReminders}
        />
      </RoleGuard>
    </div>
  );
}
