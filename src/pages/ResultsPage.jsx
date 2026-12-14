import PageHeader from '../components/PageHeader';
import ResultsTab from '../components/ResultsTab';
import RoleGuard from '../components/RoleGuard';

export default function ResultsPage({
  role,
  onRoleChange,
  results,
  examChecklist,
  onToggleChecklist,
}) {
  return (
    <div className="space-y-4">
      <PageHeader
        role={role}
        title="4 · Results & PDF"
        subtitle="DOB-Locked Report Cards & DigiLocker"
      />
      <RoleGuard
        role={role}
        requiredRoles={['parent', 'teacher', 'admin']}
        pageTitle="4 · Results & PDF"
        onRoleChange={onRoleChange}
      >
        <ResultsTab
          role={role}
          results={results}
          examChecklist={examChecklist}
          onToggleChecklist={onToggleChecklist}
        />
      </RoleGuard>
    </div>
  );
}
