import React, { useEffect, useState } from 'react';
import { apiFetch } from '../lib/api';
import { AlertBanner, DataTable, Modal, PageHeader, StatusBadge } from '../components/Ui';

export function AdminPage() {
  const [tab, setTab] = useState<'users' | 'roles' | 'audit' | 'logins'>('users');
  const [users, setUsers] = useState<any[]>([]);
  const [roles, setRoles] = useState<any[]>([]);
  const [depts, setDepts] = useState<any[]>([]);
  const [audits, setAudits] = useState<any[]>([]);
  const [logins, setLogins] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState<{ type: 'error' | 'success'; text: string } | null>(null);
  const [form, setForm] = useState({ username: '', email: '', fullName: '', password: '', roleId: '', departmentId: '' });

  const load = async () => {
    try {
      const [u, r, d, a, l] = await Promise.all([
        apiFetch<any[]>('/admin/users'),
        apiFetch<any[]>('/admin/roles'),
        apiFetch<any[]>('/admin/departments'),
        apiFetch<any[]>('/admin/audit-logs'),
        apiFetch<any[]>('/admin/login-history'),
      ]);
      setUsers(u);
      setRoles(r);
      setDepts(d);
      setAudits(a);
      setLogins(l);
    } catch (e: any) {
      setMsg({ type: 'error', text: e.message });
    }
  };

  useEffect(() => {
    load();
  }, []);

  const createUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/admin/users', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          roleId: Number(form.roleId),
          departmentId: form.departmentId ? Number(form.departmentId) : null,
        }),
      });
      setOpen(false);
      setMsg({ type: 'success', text: 'User created with RBAC role assignment.' });
      load();
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  const toggleStatus = async (u: any) => {
    try {
      await apiFetch(`/admin/users/${u.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive: !u.is_active }),
      });
      load();
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  return (
    <div>
      <PageHeader
        title="Administration, RBAC & Audit Logs"
        subtitle="18 Industrial Roles, User Provisioning, Login History & Immutable Transaction Audit Trail"
        actionLabel="Create User"
        onAction={() => setOpen(true)}
      />

      {msg && <AlertBanner type={msg.type} message={msg.text} />}

      <div className="mb-4 flex gap-2 border-b border-slate-200 pb-2">
        {(['users', 'roles', 'audit', 'logins'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`rounded-lg px-3.5 py-1.5 text-sm font-semibold capitalize ${
              tab === t ? 'bg-[#0099d8] text-white' : 'text-slate-600 hover:bg-slate-200/70'
            }`}
          >
            {t === 'audit' ? 'Audit Trail' : t === 'logins' ? 'Login History' : t}
          </button>
        ))}
      </div>

      {tab === 'users' && (
        <DataTable
          data={users}
          columns={[
            { key: 'username', header: 'Username' },
            { key: 'full_name', header: 'Full Name' },
            { key: 'role_name', header: 'Role' },
            { key: 'department_name', header: 'Department' },
            { key: 'is_active', header: 'Status', render: (r) => <StatusBadge status={r.is_active ? 'ACTIVE' : 'HOLD'} /> },
            {
              key: 'act',
              header: 'Action',
              render: (r) => (
                <button
                  type="button"
                  onClick={() => toggleStatus(r)}
                  className="rounded border border-slate-300 px-2.5 py-1 text-xs font-semibold hover:bg-slate-100"
                >
                  {r.is_active ? 'Deactivate' : 'Activate'}
                </button>
              ),
            },
          ]}
        />
      )}

      {tab === 'roles' && (
        <DataTable
          data={roles}
          columns={[
            { key: 'code', header: 'Role Code' },
            { key: 'name', header: 'Role Name' },
            { key: 'description', header: 'Permissions Scope' },
          ]}
        />
      )}

      {tab === 'audit' && (
        <DataTable
          data={audits}
          columns={[
            { key: 'username', header: 'User' },
            { key: 'module_key', header: 'Module' },
            { key: 'action', header: 'Action' },
            { key: 'entity_type', header: 'Entity' },
            { key: 'entity_id', header: 'ID' },
            { key: 'created_at', header: 'Timestamp', render: (r) => new Date(r.created_at).toLocaleString() },
          ]}
        />
      )}

      {tab === 'logins' && (
        <DataTable
          data={logins}
          columns={[
            { key: 'username', header: 'Username' },
            { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status === 'SUCCESS' ? 'APPROVED' : 'REJECTED'} /> },
            { key: 'ip_address', header: 'IP Address' },
            { key: 'created_at', header: 'Timestamp', render: (r) => new Date(r.created_at).toLocaleString() },
          ]}
        />
      )}

      <Modal open={open} title="Provision New ERP User" onClose={() => setOpen(false)}>
        <form onSubmit={createUser} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Username</label>
              <input className="w-full rounded-lg border p-2 text-sm" placeholder="Username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Email</label>
              <input type="email" className="w-full rounded-lg border p-2 text-sm" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Full Name</label>
            <input className="w-full rounded-lg border p-2 text-sm" placeholder="Full Name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Initial Password</label>
            <input type="password" className="w-full rounded-lg border p-2 text-sm" placeholder="Min 6 characters" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Role</label>
              <select className="w-full rounded-lg border p-2 text-sm" value={form.roleId} onChange={(e) => setForm({ ...form, roleId: e.target.value })} required>
                <option value="">Select Role</option>
                {roles.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Department</label>
              <select className="w-full rounded-lg border p-2 text-sm" value={form.departmentId} onChange={(e) => setForm({ ...form, departmentId: e.target.value })}>
                <option value="">Select Department</option>
                {depts.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
          </div>
          <button type="submit" className="w-full rounded-lg bg-[#0099d8] py-2 text-sm font-semibold text-white">Create User</button>
        </form>
      </Modal>
    </div>
  );
}
