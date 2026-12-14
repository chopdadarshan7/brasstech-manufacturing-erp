import React, { useEffect, useState } from 'react';
import { apiFetch } from '../lib/api';
import { AlertBanner, DataTable, Modal, PageHeader, StatusBadge } from '../components/Ui';

export function MachinesPage() {
  const [machines, setMachines] = useState<any[]>([]);
  const [maint, setMaint] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState<{ type: 'error' | 'success'; text: string } | null>(null);
  const [form, setForm] = useState({ machineId: '', maintenanceType: 'PREVENTIVE', scheduledDate: '2026-12-20', description: '', technicianName: '' });

  const load = async () => {
    try {
      const [m, mm] = await Promise.all([
        apiFetch<any[]>('/machines'),
        apiFetch<any[]>('/machines/maintenance'),
      ]);
      setMachines(m);
      setMaint(mm);
    } catch (e: any) {
      setMsg({ type: 'error', text: e.message });
    }
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id: number, status: string) => {
    try {
      await apiFetch(`/machines/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });
      load();
    } catch (e: any) {
      setMsg({ type: 'error', text: e.message });
    }
  };

  const scheduleMaint = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/machines/maintenance', {
        method: 'POST',
        body: JSON.stringify({ ...form, machineId: Number(form.machineId) }),
      });
      setOpen(false);
      setMsg({ type: 'success', text: 'Maintenance scheduled.' });
      load();
    } catch (e: any) {
      setMsg({ type: 'error', text: e.message });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Machine & Maintenance Management"
        subtitle="Tsugami CNC, DMG VMC, 400T Forging Presses & 650T Extrusion — Manual Shop-Floor Control"
        actionLabel="Schedule Maintenance"
        onAction={() => setOpen(true)}
      />

      {msg && <AlertBanner type={msg.type} message={msg.text} />}

      <DataTable
        data={machines}
        columns={[
          { key: 'machine_code', header: 'Asset ID' },
          { key: 'name', header: 'Machine Name' },
          { key: 'category', header: 'Category' },
          { key: 'manufacturer', header: 'Make' },
          { key: 'capacity_spec', header: 'Capacity' },
          { key: 'utilization_pct', header: 'Utilization %', render: (r) => `${r.utilization_pct}%` },
          {
            key: 'status',
            header: 'Status',
            render: (r) => (
              <select
                value={r.status}
                onChange={(e) => updateStatus(r.id, e.target.value)}
                className="rounded border border-slate-300 bg-white px-2 py-1 text-xs font-semibold"
              >
                {['RUNNING', 'IDLE', 'MAINTENANCE', 'BREAKDOWN', 'OFFLINE'].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            ),
          },
        ]}
      />

      <div>
        <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-slate-700">
          Maintenance Schedule &amp; Breakdown Logs
        </h3>
        <DataTable
          data={maint}
          columns={[
            { key: 'machine_code', header: 'Asset ID' },
            { key: 'machine_name', header: 'Machine' },
            { key: 'maintenance_type', header: 'Type' },
            { key: 'scheduled_date', header: 'Scheduled', render: (r) => new Date(r.scheduled_date).toLocaleDateString() },
            { key: 'description', header: 'Description' },
            { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          ]}
        />
      </div>

      <Modal open={open} title="Schedule Machine Maintenance" onClose={() => setOpen(false)}>
        <form onSubmit={scheduleMaint} className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Machine</label>
            <select className="w-full rounded-lg border p-2 text-sm" value={form.machineId} onChange={(e) => setForm({ ...form, machineId: e.target.value })} required>
              <option value="">Select Machine</option>
              {machines.map((m) => <option key={m.id} value={m.id}>{m.machine_code} — {m.name}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Maintenance Type</label>
              <select className="w-full rounded-lg border p-2 text-sm" value={form.maintenanceType} onChange={(e) => setForm({ ...form, maintenanceType: e.target.value })}>
                <option value="PREVENTIVE">Preventive</option>
                <option value="BREAKDOWN">Breakdown</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Scheduled Date</label>
              <input type="date" className="w-full rounded-lg border p-2 text-sm" value={form.scheduledDate} onChange={(e) => setForm({ ...form, scheduledDate: e.target.value })} required />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Checklist / Issue Description</label>
            <textarea className="w-full rounded-lg border p-2 text-sm" rows={3} placeholder="Maintenance checklist / issue description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
          </div>
          <button type="submit" className="w-full rounded-lg bg-[#0099d8] py-2 text-sm font-semibold text-white">Save Schedule</button>
        </form>
      </Modal>
    </div>
  );
}
