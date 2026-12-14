import React, { useEffect, useState } from 'react';
import { apiFetch } from '../lib/api';
import { AlertBanner, DataTable, Modal, PageHeader, StatusBadge } from '../components/Ui';

export function SubcontractingPage() {
  const [challans, setChallans] = useState<any[]>([]);
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState<{ type: 'error' | 'success'; text: string } | null>(null);
  const [form, setForm] = useState({ supplierId: '', productId: '', platingType: 'NICKEL', qtySent: '500', expectedReturnDate: '2026-12-25' });

  const load = async () => {
    try {
      const [c, lookups] = await Promise.all([
        apiFetch<any[]>('/subcontracting'),
        apiFetch<{ suppliers: any[]; products: any[] }>('/subcontracting/lookups'),
      ]);
      setChallans(c);
      setSuppliers(lookups.suppliers);
      setProducts(lookups.products);
    } catch (e: any) {
      setMsg({ type: 'error', text: e.message });
    }
  };

  useEffect(() => {
    load();
  }, []);

  const createChallan = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/subcontracting', {
        method: 'POST',
        body: JSON.stringify({
          supplierId: Number(form.supplierId),
          productId: Number(form.productId),
          platingType: form.platingType,
          qtySent: Number(form.qtySent),
          expectedReturnDate: form.expectedReturnDate,
        }),
      });
      setOpen(false);
      setMsg({ type: 'success', text: 'Subcontract plating challan created.' });
      load();
    } catch (e: any) {
      setMsg({ type: 'error', text: e.message });
    }
  };

  const receiveAll = async (c: any) => {
    const remaining = Number(c.qty_sent) - Number(c.qty_received) - Number(c.qty_rejected);
    if (remaining <= 0) return;
    try {
      await apiFetch(`/subcontracting/${c.id}/receive`, {
        method: 'POST',
        body: JSON.stringify({ qtyReceived: remaining, qtyRejected: 0 }),
      });
      setMsg({ type: 'success', text: `Received ${remaining} pcs from ${c.vendor_name}.` });
      load();
    } catch (e: any) {
      setMsg({ type: 'error', text: e.message });
    }
  };

  return (
    <div>
      <PageHeader
        title="Subcontracting & Plating Partners"
        subtitle="External Nickel, Chrome, Tin, Silver & Zinc Plating Challans and Quantity Reconciliation"
        actionLabel="New Plating Challan"
        onAction={() => setOpen(true)}
      />

      {msg && <AlertBanner type={msg.type} message={msg.text} />}

      <DataTable
        data={challans}
        columns={[
          { key: 'challan_number', header: 'Challan #' },
          { key: 'vendor_name', header: 'Plating Vendor' },
          { key: 'product_code', header: 'Product' },
          { key: 'plating_type', header: 'Plating' },
          { key: 'qty_sent', header: 'Sent' },
          { key: 'qty_received', header: 'Received' },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          {
            key: 'act',
            header: 'Action',
            render: (r) =>
              r.status === 'SENT' || r.status === 'PARTIAL_RECEIVED' ? (
                <button
                  type="button"
                  onClick={() => receiveAll(r)}
                  className="rounded bg-[#0099d8] px-2.5 py-1 text-xs font-semibold text-white"
                >
                  Receive Inward
                </button>
              ) : (
                'Reconciled'
              ),
          },
        ]}
      />

      <Modal open={open} title="Issue Subcontract Plating Challan" onClose={() => setOpen(false)}>
        <form onSubmit={createChallan} className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Plating Partner</label>
            <select className="w-full rounded-lg border p-2 text-sm" value={form.supplierId} onChange={(e) => setForm({ ...form, supplierId: e.target.value })} required>
              <option value="">Select Plating Partner</option>
              {suppliers.map((s) => <option key={s.id} value={s.id}>{s.legal_name}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Product</label>
            <select className="w-full rounded-lg border p-2 text-sm" value={form.productId} onChange={(e) => setForm({ ...form, productId: e.target.value })} required>
              <option value="">Select Product</option>
              {products.map((p) => <option key={p.id} value={p.id}>{p.product_code} — {p.name}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Plating Type</label>
              <select className="w-full rounded-lg border p-2 text-sm" value={form.platingType} onChange={(e) => setForm({ ...form, platingType: e.target.value })}>
                {['NICKEL', 'CHROME', 'TIN', 'SILVER', 'ZINC'].map((pt) => <option key={pt} value={pt}>{pt}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Quantity Sent</label>
              <input type="number" className="w-full rounded-lg border p-2 text-sm" placeholder="Qty Sent" value={form.qtySent} onChange={(e) => setForm({ ...form, qtySent: e.target.value })} required />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Expected Return</label>
              <input type="date" className="w-full rounded-lg border p-2 text-sm" value={form.expectedReturnDate} onChange={(e) => setForm({ ...form, expectedReturnDate: e.target.value })} required />
            </div>
          </div>
          <button type="submit" className="w-full rounded-lg bg-[#0099d8] py-2 text-sm font-semibold text-white">Issue Challan</button>
        </form>
      </Modal>
    </div>
  );
}
