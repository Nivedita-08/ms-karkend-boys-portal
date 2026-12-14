import AdmissionsTab from '../components/AdmissionsTab';
import PageHeader from '../components/PageHeader';
import RoleGuard from '../components/RoleGuard';

export default function AdmissionsPage({
  role,
  onRoleChange,
  applications,
  onAddApplication,
  onAdvanceStage,
}) {
  return (
    <div className="space-y-4">
      <PageHeader
        role={role}
        title="1 · Online Admissions"
        subtitle="Application Form & Live Status Tracker"
      />
      <RoleGuard
        role={role}
        requiredRoles={['parent', 'accounts', 'admin']}
        pageTitle="1 · Online Admissions"
        onRoleChange={onRoleChange}
      >
        <AdmissionsTab
          role={role}
          applications={applications}
          onAddApplication={onAddApplication}
          onAdvanceStage={onAdvanceStage}
        />
      </RoleGuard>
    </div>
  );
}
