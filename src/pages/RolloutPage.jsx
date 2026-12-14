import PageHeader from '../components/PageHeader';
import RoleGuard from '../components/RoleGuard';
import RolloutTab from '../components/RolloutTab';

export default function RolloutPage({
  role,
  onRoleChange,
  rolloutWeeks,
  onToggleWeek,
  devChecklist,
  onToggleDevItem,
}) {
  return (
    <div className="space-y-4">
      <PageHeader
        role={role}
        title="Rollout & Safety"
        subtitle="30-Day Rollout Plan & Go-Live Checklist"
      />
      <RoleGuard
        role={role}
        requiredRoles={['admin']}
        pageTitle="Rollout & Safety"
        onRoleChange={onRoleChange}
      >
        <RolloutTab
          rolloutWeeks={rolloutWeeks}
          onToggleWeek={onToggleWeek}
          devChecklist={devChecklist}
          onToggleDevItem={onToggleDevItem}
        />
      </RoleGuard>
    </div>
  );
}
