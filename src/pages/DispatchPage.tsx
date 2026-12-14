import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch, exportToCsv } from '../lib/api';
import { AlertBanner, DataTable, Modal, PageHeader, StatusBadge } from '../components/Ui';

export function DispatchPage() {
  const navigate = useNavigate();
  const [dispatches, setDispatches] = useState<any[]>([]);
  const [salesOrders, setSalesOrders] = useState<any[]>([]);
  const [prodOrders, setProdOrders] = useState<any[]>([]);
  const [lots, setLots] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState<{ type: 'error' | 'success'; text: string } | null>(null);
  const [form, setForm] = useState({ salesOrderId: '', productionOrderId: '', materialLotId: '', quantityDispatched: '100', carrierName: '', trackingNumber: '', exportCountry: 'Germany' });

  const load = async () => {
    try {
      const [d, lookups] = await Promise.all([
        apiFetch<any[]>('/dispatch'),
        apiFetch<{ salesOrders: any[]; productionOrders: any[]; materialLots: any[] }>('/dispatch/lookups'),
      ]);
      setDispatches(d);
      setSalesOrders(lookups.salesOrders);
      setProdOrders(lookups.productionOrders);
      setLots(lookups.materialLots);
    } catch (e: any) {
      setMsg({ type: 'error', text: e.message });
    }
  };

  useEffect(() => {
    load();
  }, []);

  const createDispatch = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/dispatch', {
        method: 'POST',
        body: JSON.stringify({
          salesOrderId: Number(form.salesOrderId),
          productionOrderId: form.productionOrderId ? Number(form.productionOrderId) : null,
          materialLotId: form.materialLotId ? Number(form.materialLotId) : null,
          quantityDispatched: Number(form.quantityDispatched),
          carrierName: form.carrierName,
          trackingNumber: form.trackingNumber,
          exportCountry: form.exportCountry,
        }),
      });
      setOpen(false);
      setMsg({ type: 'success', text: 'Dispatch & Packing List created with Certificate of Conformity.' });
      load();
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  return (
    <div>
      <PageHeader
        title="Dispatch & Export Management"
        subtitle="QA Release Gate Enforced — Packing Lists, Export Documentation & Certificate of Conformity"
        actionLabel="Create Dispatch"
        onAction={() => setOpen(true)}
        onExport={() => exportToCsv('brasstech-dispatches.csv', dispatches)}
      />

      {msg && (
        <div>
          <AlertBanner type={msg.type} message={msg.text} />
          {msg.type === 'error' && msg.text.includes('QA Release Gate') && (
            <div className="mb-4 flex items-center justify-between rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900">
              <span>To release this lot: open <strong>Quality Control → Record Inspection → Stage: Final QA Release → PASSED</strong>.</span>
              <button
                type="button"
                onClick={() => navigate('/quality')}
                className="ml-3 shrink-0 rounded-lg bg-[#0099d8] px-3 py-1.5 font-semibold text-white hover:bg-[#0284c7]"
              >
                Open Quality Control
              </button>
            </div>
          )}
        </div>
      )}

      <DataTable
        data={dispatches}
        columns={[
          { key: 'dispatch_number', header: 'Dispatch #' },
          { key: 'packing_list_number', header: 'Packing List' },
          { key: 'so_number', header: 'Sales Order' },
          { key: 'customer_name', header: 'Customer' },
          { key: 'heat_number', header: 'Heat #' },
          { key: 'quantity_dispatched', header: 'Qty' },
          { key: 'export_country', header: 'Destination' },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
        ]}
      />

      <Modal open={open} title="Create Export / Domestic Dispatch" onClose={() => setOpen(false)}>
        <form onSubmit={createDispatch} className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Sales Order</label>
            <select className="w-full rounded-lg border p-2 text-sm" value={form.salesOrderId} onChange={(e) => setForm({ ...form, salesOrderId: e.target.value })} required>
              <option value="">Select Sales Order</option>
              {salesOrders.map((s) => <option key={s.id} value={s.id}>{s.so_number} — {s.customer_name}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Production Order (Final QA Release Required)</label>
            <select className="w-full rounded-lg border p-2 text-sm" value={form.productionOrderId} onChange={(e) => setForm({ ...form, productionOrderId: e.target.value })} required>
              <option value="">Select Production Order (Requires Final QA Release)</option>
              {prodOrders.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.po_prod_number} — {p.product_code} [{p.qa_released ? '✓ QA Released' : '⏳ Needs Final QA'}]
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Heat Lot (Optional)</label>
            <select className="w-full rounded-lg border p-2 text-sm" value={form.materialLotId} onChange={(e) => setForm({ ...form, materialLotId: e.target.value })}>
              <option value="">Link Heat Lot (Optional)</option>
              {lots.map((l) => <option key={l.id} value={l.id}>{l.heat_number} ({l.qc_status})</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Quantity Dispatched</label>
              <input type="number" className="w-full rounded-lg border p-2 text-sm" placeholder="Qty Dispatched" value={form.quantityDispatched} onChange={(e) => setForm({ ...form, quantityDispatched: e.target.value })} required />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Destination Country</label>
              <input className="w-full rounded-lg border p-2 text-sm" placeholder="Destination Country" value={form.exportCountry} onChange={(e) => setForm({ ...form, exportCountry: e.target.value })} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Carrier / Forwarder</label>
              <input className="w-full rounded-lg border p-2 text-sm" placeholder="Carrier / Forwarder" value={form.carrierName} onChange={(e) => setForm({ ...form, carrierName: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">AWB / Container #</label>
              <input className="w-full rounded-lg border p-2 text-sm" placeholder="AWB / Container #" value={form.trackingNumber} onChange={(e) => setForm({ ...form, trackingNumber: e.target.value })} />
            </div>
          </div>
          <button type="submit" className="w-full rounded-lg bg-[#0099d8] py-2 text-sm font-semibold text-white">Generate Packing List &amp; Dispatch</button>
        </form>
      </Modal>
    </div>
  );
}
