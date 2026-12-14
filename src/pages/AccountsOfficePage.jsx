import AccountsOfficeTab from '../components/AccountsOfficeTab';
import PageHeader from '../components/PageHeader';
import RoleGuard from '../components/RoleGuard';

export default function AccountsOfficePage({
  role,
  onRoleChange,
  fees,
  lastWebhook,
  onOpenBhimCheckout,
  onViewReceipt,
  onCreateChallan,
  onSendSingleReminder,
  onSendPendingReminders,
}) {
  return (
    <div className="space-y-4">
      <PageHeader
        role={role}
        title="Accounts Office"
        subtitle="Fee Ledger, BHIM UPI API & Daily Reconciliation"
      />
      <RoleGuard
        role={role}
        requiredRoles={['accounts', 'admin']}
        pageTitle="Accounts Office"
        onRoleChange={onRoleChange}
      >
        <AccountsOfficeTab
          fees={fees}
          lastWebhook={lastWebhook}
          onOpenBhimCheckout={onOpenBhimCheckout}
          onViewReceipt={onViewReceipt}
          onCreateChallan={onCreateChallan}
          onSendSingleReminder={onSendSingleReminder}
          onSendPendingReminders={onSendPendingReminders}
        />
      </RoleGuard>
    </div>
  );
}
