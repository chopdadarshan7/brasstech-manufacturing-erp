import React, { useEffect, useState } from 'react';
import { apiFetch, exportToCsv } from '../lib/api';
import { AlertBanner, DataTable, Modal, PageHeader, StatusBadge } from '../components/Ui';

export function HrPage() {
  const [employees, setEmployees] = useState<any[]>([]);
  const [depts, setDepts] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState<{ type: 'error' | 'success'; text: string } | null>(null);
  const [form, setForm] = useState({ employeeCode: '', fullName: '', departmentId: '', designation: '', shiftPattern: 'SHIFT_A', joiningDate: '2026-01-01', skills: '' });

  const load = async () => {
    try {
      const [e, d] = await Promise.all([
        apiFetch<any[]>('/hr/employees'),
        apiFetch<any[]>('/admin/departments'),
      ]);
      setEmployees(e);
      setDepts(d);
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  useEffect(() => {
    load();
  }, []);

  const createEmp = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/hr/employees', {
        method: 'POST',
        body: JSON.stringify({ ...form, departmentId: form.departmentId ? Number(form.departmentId) : null }),
      });
      setOpen(false);
      setMsg({ type: 'success', text: 'Employee record added.' });
      load();
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  return (
    <div>
      <PageHeader
        title="HR, Shifts & Workforce Management"
        subtitle="Demo employee records shown; import verified HR roster before live payroll rollout"
        actionLabel="New Employee"
        onAction={() => setOpen(true)}
        onExport={() => exportToCsv('brasstech-employees.csv', employees)}
      />

      {msg && <AlertBanner type={msg.type} message={msg.text} />}

      <DataTable
        data={employees}
        columns={[
          { key: 'employee_code', header: 'Emp ID' },
          { key: 'full_name', header: 'Name' },
          { key: 'department_name', header: 'Department' },
          { key: 'designation', header: 'Designation' },
          { key: 'shift_pattern', header: 'Shift' },
          { key: 'skills', header: 'Skills' },
          { key: 'safety_training_status', header: 'Safety', render: (r) => <StatusBadge status={r.safety_training_status} /> },
        ]}
      />

      <Modal open={open} title="Add Employee Profile" onClose={() => setOpen(false)}>
        <form onSubmit={createEmp} className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Employee Code</label>
            <input className="w-full rounded-lg border p-2 text-sm" placeholder="e.g. DEMO-EMP-006" value={form.employeeCode} onChange={(e) => setForm({ ...form, employeeCode: e.target.value })} required />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Full Name</label>
            <input className="w-full rounded-lg border p-2 text-sm" placeholder="Employee full name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Department</label>
              <select className="w-full rounded-lg border p-2 text-sm" value={form.departmentId} onChange={(e) => setForm({ ...form, departmentId: e.target.value })}>
                <option value="">Select Department</option>
                {depts.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Designation</label>
              <input className="w-full rounded-lg border p-2 text-sm" placeholder="Designation" value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} required />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Shift Pattern</label>
              <select className="w-full rounded-lg border p-2 text-sm" value={form.shiftPattern} onChange={(e) => setForm({ ...form, shiftPattern: e.target.value })}>
                <option value="SHIFT_A">Shift A</option>
                <option value="SHIFT_B">Shift B</option>
                <option value="SHIFT_C">Shift C</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Joining Date</label>
              <input type="date" className="w-full rounded-lg border p-2 text-sm" value={form.joiningDate} onChange={(e) => setForm({ ...form, joiningDate: e.target.value })} required />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Skills &amp; Certifications</label>
            <input className="w-full rounded-lg border p-2 text-sm" placeholder="CNC, Forging, CMM, Safety..." value={form.skills} onChange={(e) => setForm({ ...form, skills: e.target.value })} />
          </div>
          <button type="submit" className="w-full rounded-lg bg-[#0099d8] py-2 text-sm font-semibold text-white">Save Employee</button>
        </form>
      </Modal>
    </div>
  );
}
