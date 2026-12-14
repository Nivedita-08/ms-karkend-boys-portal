import { useState } from 'react';
import { Trash2, UserPlus, Users } from 'lucide-react';
import { SCHOOL_CLASSES } from '../data/initialData';

export default function StaffManagementTab({
  staffList,
  onAddStaff,
  onRemoveStaff,
}) {
  const [filterRole, setFilterRole] = useState('all');
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({
    name: '',
    staffRole: 'teacher',
    role: '',
    classAssigned: 'Class 5',
    phone: '',
    email: '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onAddStaff({
      name: form.name.trim(),
      staffRole: form.staffRole,
      role: form.role.trim() || (form.staffRole === 'teacher' ? 'Class Teacher' : 'Office Staff'),
      classAssigned: form.classAssigned,
      phone: form.phone.trim(),
      email: form.email.trim(),
    });
    setForm({
      name: '',
      staffRole: 'teacher',
      role: '',
      classAssigned: 'Class 5',
      phone: '',
      email: '',
    });
  };

  const filteredStaff = staffList.filter((st) => {
    const matchesRole = filterRole === 'all' || st.staffRole === filterRole;
    const q = search.toLowerCase();
    const matchesSearch =
      st.name.toLowerCase().includes(q) ||
      st.role.toLowerCase().includes(q) ||
      st.classAssigned.toLowerCase().includes(q) ||
      st.id.toLowerCase().includes(q);
    return matchesRole && matchesSearch;
  });

  const badgeClass = (staffRole) => {
    if (staffRole === 'admin') return 'bg-purple-100 text-purple-800';
    if (staffRole === 'accounts') return 'bg-amber-100 text-amber-800';
    return 'bg-emerald-100 text-emerald-800';
  };

  return (
    <section className="space-y-6">
      {/* Admin Staff Header */}
      <div className="rounded-2xl bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-900 text-white p-5 sm:p-6 shadow-md flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 text-purple-200 text-xs font-bold">
            <Users className="w-3.5 h-3.5" /> Admin / Principal · Staff Management
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold">
            Add &amp; Remove School Staff Details
          </h2>
          <p className="text-xs text-purple-100">
            Manage Teachers, Accounts Officers, and Admin staff across Nursery to Class 12. Updates
            sync with WhatsApp Automation &amp; Supabase staff records.
          </p>
        </div>
        <div className="px-4 py-2 rounded-xl bg-white/10 border border-white/20 text-xs font-bold">
          Active Staff: {staffList.length}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Add Staff Form */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-purple-700" />
            <h3 className="text-base font-bold text-slate-900">Add New Staff Member</h3>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Full Name *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Priya Kumari"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-purple-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Staff Role *</label>
                <select
                  value={form.staffRole}
                  onChange={(e) => setForm({ ...form, staffRole: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none"
                >
                  <option value="teacher">Teacher (2FA)</option>
                  <option value="accounts">Accounts Office (2FA)</option>
                  <option value="admin">Admin / Principal (2FA)</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Assigned Class / Dept *
                </label>
                <select
                  value={form.classAssigned}
                  onChange={(e) => setForm({ ...form, classAssigned: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none"
                >
                  {SCHOOL_CLASSES.map((cls) => (
                    <option key={cls} value={cls}>
                      {cls}
                    </option>
                  ))}
                  <option value="Accounts Office">Accounts Office</option>
                  <option value="Administration">Administration</option>
                  <option value="All Classes">All Classes</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Designation / Subject *
              </label>
              <input
                type="text"
                required
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                placeholder="e.g. English & Class 4 Teacher"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-purple-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  WhatsApp Mobile *
                </label>
                <input
                  type="tel"
                  required
                  pattern="[0-9]{10}"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="10-digit mobile"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Official Email *</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="staff@mskarkendboys.in"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-sm font-semibold transition cursor-pointer"
            >
              Add Staff Member &amp; Save
            </button>
          </form>
        </div>

        {/* Right: Staff Directory with Remove */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-slate-900">School Staff Directory</h3>
              <p className="text-xs text-slate-500">
                Remove inactive staff or filter by role
              </p>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search staff..."
                className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs focus:outline-none"
              />
              <select
                value={filterRole}
                onChange={(e) => setFilterRole(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs focus:outline-none"
              >
                <option value="all">All Roles</option>
                <option value="teacher">Teachers</option>
                <option value="accounts">Accounts</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>

          <div className="space-y-3">
            {filteredStaff.length === 0 ? (
              <p className="text-xs text-slate-500">No staff members match your search.</p>
            ) : (
              filteredStaff.map((st) => (
                <div
                  key={st.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-bold text-slate-500">{st.id}</span>
                      <span className="text-sm font-bold text-slate-900">{st.name}</span>
                      <span
                        className={`px-2 py-0.5 rounded-full font-semibold uppercase text-[10px] ${badgeClass(
                          st.staffRole
                        )}`}
                      >
                        {st.staffRole}
                      </span>
                    </div>
                    <p className="text-slate-700 font-medium">
                      {st.role} · <span className="text-blue-700">{st.classAssigned}</span>
                    </p>
                    <p className="text-slate-500">
                      WhatsApp: <span className="font-mono">{st.phone}</span>
                      {st.email ? ` · ${st.email}` : ''}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onRemoveStaff(st.id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-semibold transition cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Remove Staff
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
