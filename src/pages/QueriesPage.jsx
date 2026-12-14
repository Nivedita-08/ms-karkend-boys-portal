import PageHeader from '../components/PageHeader';
import QueriesTab from '../components/QueriesTab';

export default function QueriesPage({
  role,
  queries,
  onRaiseQuery,
  onUpdateQueryStatus,
}) {
  return (
    <div className="space-y-4">
      <PageHeader
        role={role}
        title="Queries & Helpdesk"
        subtitle="Raise & Resolve Queries Across Student, Parent, Teacher, Accounts & Admin"
      />
      <QueriesTab
        role={role}
        queries={queries}
        onRaiseQuery={onRaiseQuery}
        onUpdateQueryStatus={onUpdateQueryStatus}
      />
    </div>
  );
}
