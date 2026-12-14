import PageHeader from '../components/PageHeader';
import RoleGuard from '../components/RoleGuard';
import StaffManagementTab from '../components/StaffManagementTab';

export default function StaffManagementPage({
  role,
  onRoleChange,
  staffList,
  onAddStaff,
  onRemoveStaff,
}) {
  return (
    <div className="space-y-4">
      <PageHeader
        role={role}
        title="Staff Management"
        subtitle="Admin Add & Remove Staff Details"
      />
      <RoleGuard
        role={role}
        requiredRoles={['admin']}
        pageTitle="Staff Management"
        onRoleChange={onRoleChange}
      >
        <StaffManagementTab
          staffList={staffList}
          onAddStaff={onAddStaff}
          onRemoveStaff={onRemoveStaff}
        />
      </RoleGuard>
    </div>
  );
}
