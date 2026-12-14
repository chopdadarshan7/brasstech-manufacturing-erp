import React, { useEffect, useState } from 'react';
import { apiFetch, exportToCsv } from '../lib/api';
import { AlertBanner, DataTable, Modal, PageHeader, StatusBadge } from '../components/Ui';

export function ProductionPage() {
  const [tab, setTab] = useState<'orders' | 'jobs'>('orders');
  const [orders, setOrders] = useState<any[]>([]);
  const [jobs, setJobs] = useState<any[]>([]);
  const [salesOrders, setSalesOrders] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [lots, setLots] = useState<any[]>([]);
  const [machines, setMachines] = useState<any[]>([]);
  const [modal, setModal] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ type: 'error' | 'success'; text: string } | null>(null);

  const [poForm, setPoForm] = useState({ salesOrderId: '', productId: '', plannedQty: '500', materialLotId: '', plannedStartDate: '2026-12-14', plannedEndDate: '2026-12-28' });
  const [entryForm, setEntryForm] = useState({ jobCardId: '', machineId: '', shiftCode: 'SHIFT_A', goodQty: '100', rejectedQty: '2', reworkQty: '0', scrapQty: '1', downtimeMinutes: '0' });

  const load = async () => {
    try {
      const [po, jc, lookups] = await Promise.all([
        apiFetch<any[]>('/production/orders'),
        apiFetch<any[]>('/production/job-cards'),
        apiFetch<{ salesOrders: any[]; products: any[]; lots: any[]; machines: any[] }>('/production/lookups'),
      ]);
      setOrders(po);
      setJobs(jc);
      setSalesOrders(lookups.salesOrders);
      setProducts(lookups.products);
      setLots(lookups.lots);
      setMachines(lookups.machines);
    } catch (e: any) {
      setMsg({ type: 'error', text: e.message });
    }
  };

  useEffect(() => {
    load();
  }, []);

  const createOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/production/orders', {
        method: 'POST',
        body: JSON.stringify({
          salesOrderId: poForm.salesOrderId ? Number(poForm.salesOrderId) : null,
          productId: Number(poForm.productId),
          plannedQty: Number(poForm.plannedQty),
          materialLotId: poForm.materialLotId ? Number(poForm.materialLotId) : null,
          plannedStartDate: poForm.plannedStartDate,
          plannedEndDate: poForm.plannedEndDate,
        }),
      });
      setModal(null);
      setMsg({ type: 'success', text: 'Production Order & Job Cards created.' });
      load();
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  const recordEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/production/entries', {
        method: 'POST',
        body: JSON.stringify({
          jobCardId: Number(entryForm.jobCardId),
          machineId: entryForm.machineId ? Number(entryForm.machineId) : null,
          shiftCode: entryForm.shiftCode,
          goodQty: Number(entryForm.goodQty),
          rejectedQty: Number(entryForm.rejectedQty),
          reworkQty: Number(entryForm.reworkQty),
          scrapQty: Number(entryForm.scrapQty),
          downtimeMinutes: Number(entryForm.downtimeMinutes),
        }),
      });
      setModal(null);
      setMsg({ type: 'success', text: 'Shop-floor production entry recorded.' });
      load();
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  return (
    <div>
      <PageHeader
        title="Production Planning & Shop-Floor MES"
        subtitle="Brass Extrusion, Hot Forging, CNC Turning, Sliding Head, VMC & Secondary Operations"
        actionLabel={tab === 'jobs' ? 'Record Shop-Floor Entry' : 'New Production Order'}
        onAction={() => setModal(tab === 'jobs' ? 'entry' : 'po')}
        onExport={() => exportToCsv(`brasstech-production-${tab}.csv`, tab === 'orders' ? orders : jobs)}
      />

      {msg && <AlertBanner type={msg.type} message={msg.text} />}

      <div className="mb-4 flex gap-2 border-b border-slate-200 pb-2">
        {(['orders', 'jobs'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`rounded-lg px-3.5 py-1.5 text-sm font-semibold ${
              tab === t ? 'bg-[#0099d8] text-white' : 'text-slate-600 hover:bg-slate-200/70'
            }`}
          >
            {t === 'orders' ? 'Production Orders' : 'Job Cards & Shop Floor'}
          </button>
        ))}
      </div>

      {tab === 'orders' && (
        <DataTable
          data={orders}
          columns={[
            { key: 'po_prod_number', header: 'Prod Order #' },
            { key: 'so_number', header: 'Sales Order' },
            { key: 'product_code', header: 'Product' },
            { key: 'heat_number', header: 'Heat Lot' },
            { key: 'planned_qty', header: 'Planned' },
            { key: 'completed_qty', header: 'Good Qty' },
            { key: 'rejected_qty', header: 'Rejected' },
            { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          ]}
        />
      )}

      {tab === 'jobs' && (
        <DataTable
          data={jobs}
          columns={[
            { key: 'job_card_number', header: 'Job Card #' },
            { key: 'po_prod_number', header: 'Prod Order' },
            { key: 'process_name', header: 'Operation' },
            { key: 'machine_name', header: 'Machine' },
            { key: 'shift_code', header: 'Shift' },
            { key: 'target_qty', header: 'Target' },
            { key: 'good_qty', header: 'Good' },
            { key: 'rejected_qty', header: 'Rej' },
            { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          ]}
        />
      )}

      <Modal open={modal === 'po'} title="Create Production Order" onClose={() => setModal(null)}>
        <form onSubmit={createOrder} className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Sales Order (Optional)</label>
            <select className="w-full rounded-lg border p-2 text-sm" value={poForm.salesOrderId} onChange={(e) => setPoForm({ ...poForm, salesOrderId: e.target.value })}>
              <option value="">Link Sales Order (Optional)</option>
              {salesOrders.map((s) => <option key={s.id} value={s.id}>{s.so_number} — {s.customer_name}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Product</label>
            <select className="w-full rounded-lg border p-2 text-sm" value={poForm.productId} onChange={(e) => setPoForm({ ...poForm, productId: e.target.value })} required>
              <option value="">Select Product</option>
              {products.map((p) => <option key={p.id} value={p.id}>{p.product_code} — {p.name}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Approved Heat Lot (Optional)</label>
            <select className="w-full rounded-lg border p-2 text-sm" value={poForm.materialLotId} onChange={(e) => setPoForm({ ...poForm, materialLotId: e.target.value })}>
              <option value="">Assign Approved Heat Lot (Optional)</option>
              {lots.filter((l) => l.qc_status === 'APPROVED').map((l) => <option key={l.id} value={l.id}>{l.heat_number} ({l.available_qty} {l.uom})</option>)}
            </select>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Planned Qty</label>
              <input type="number" className="w-full rounded-lg border p-2 text-sm" placeholder="Planned Qty" value={poForm.plannedQty} onChange={(e) => setPoForm({ ...poForm, plannedQty: e.target.value })} required />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Start Date</label>
              <input type="date" className="w-full rounded-lg border p-2 text-sm" value={poForm.plannedStartDate} onChange={(e) => setPoForm({ ...poForm, plannedStartDate: e.target.value })} required />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Target End Date</label>
              <input type="date" className="w-full rounded-lg border p-2 text-sm" value={poForm.plannedEndDate} onChange={(e) => setPoForm({ ...poForm, plannedEndDate: e.target.value })} required />
            </div>
          </div>
          <button type="submit" className="w-full rounded-lg bg-[#0099d8] py-2 text-sm font-semibold text-white">Release Production Order</button>
        </form>
      </Modal>

      <Modal open={modal === 'entry'} title="Record Shop-Floor Production Entry" onClose={() => setModal(null)}>
        <form onSubmit={recordEntry} className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Job Card</label>
            <select className="w-full rounded-lg border p-2 text-sm" value={entryForm.jobCardId} onChange={(e) => setEntryForm({ ...entryForm, jobCardId: e.target.value })} required>
              <option value="">Select Job Card</option>
              {jobs.map((j) => <option key={j.id} value={j.id}>{j.job_card_number} — {j.process_name} ({j.product_code})</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Machine</label>
              <select className="w-full rounded-lg border p-2 text-sm" value={entryForm.machineId} onChange={(e) => setEntryForm({ ...entryForm, machineId: e.target.value })}>
                <option value="">Select Machine</option>
                {machines.map((m) => <option key={m.id} value={m.id}>{m.machine_code} — {m.name}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Shift</label>
              <select className="w-full rounded-lg border p-2 text-sm" value={entryForm.shiftCode} onChange={(e) => setEntryForm({ ...entryForm, shiftCode: e.target.value })}>
                <option value="SHIFT_A">Shift A (Day)</option>
                <option value="SHIFT_B">Shift B (Evening)</option>
                <option value="SHIFT_C">Shift C (Night)</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-4 gap-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Good Qty</label>
              <input type="number" className="w-full rounded-lg border p-2 text-sm" placeholder="Good" value={entryForm.goodQty} onChange={(e) => setEntryForm({ ...entryForm, goodQty: e.target.value })} required />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Rejected</label>
              <input type="number" className="w-full rounded-lg border p-2 text-sm" placeholder="Rejected" value={entryForm.rejectedQty} onChange={(e) => setEntryForm({ ...entryForm, rejectedQty: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Rework</label>
              <input type="number" className="w-full rounded-lg border p-2 text-sm" placeholder="Rework" value={entryForm.reworkQty} onChange={(e) => setEntryForm({ ...entryForm, reworkQty: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Scrap</label>
              <input type="number" className="w-full rounded-lg border p-2 text-sm" placeholder="Scrap" value={entryForm.scrapQty} onChange={(e) => setEntryForm({ ...entryForm, scrapQty: e.target.value })} />
            </div>
          </div>
          <button type="submit" className="w-full rounded-lg bg-[#0099d8] py-2 text-sm font-semibold text-white">Submit Shift Output</button>
        </form>
      </Modal>
    </div>
  );
}
