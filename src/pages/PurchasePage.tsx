import React, { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { apiFetch, exportToCsv } from '../lib/api';
import { AlertBanner, DataTable, Modal, PageHeader, StatusBadge } from '../components/Ui';

export function PurchasePage() {
  const [tab, setTab] = useState<'pos' | 'grns' | 'prs' | 'suppliers'>('pos');
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [prs, setPrs] = useState<any[]>([]);
  const [pos, setPos] = useState<any[]>([]);
  const [grns, setGrns] = useState<any[]>([]);
  const [items, setItems] = useState<any[]>([]);
  const [modal, setModal] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ type: 'error' | 'success'; text: string } | null>(null);

  const [poForm, setPoForm] = useState({ supplierId: '', inventoryItemId: '', quantity: '500', unitPrice: '560', expectedDate: '2026-12-30' });
  const [grnForm, setGrnForm] = useState({ poId: '', inventoryItemId: '', receivedQty: '250', heatNumber: '', alloyGrade: 'CuZn39Pb3' });

  const load = async () => {
    try {
      const [s, pr, po, g, it] = await Promise.all([
        apiFetch<any[]>('/purchase/suppliers'),
        apiFetch<any[]>('/purchase/requisitions'),
        apiFetch<any[]>('/purchase/orders'),
        apiFetch<any[]>('/purchase/grns'),
        apiFetch<any[]>('/inventory/items'),
      ]);
      setSuppliers(s);
      setPrs(pr);
      setPos(po);
      setGrns(g);
      setItems(it);
    } catch (e: any) {
      setMsg({ type: 'error', text: e.message });
    }
  };

  useEffect(() => {
    load();
  }, []);

  const createPo = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/purchase/orders', {
        method: 'POST',
        body: JSON.stringify({
          supplierId: Number(poForm.supplierId),
          expectedDate: poForm.expectedDate,
          items: [{ inventoryItemId: Number(poForm.inventoryItemId), quantity: Number(poForm.quantity), unitPrice: Number(poForm.unitPrice) }],
        }),
      });
      setModal(null);
      setMsg({ type: 'success', text: 'Purchase Order created (Pending Approval).' });
      load();
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  const createGrn = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/purchase/grns', {
        method: 'POST',
        body: JSON.stringify({
          poId: Number(grnForm.poId),
          inventoryItemId: Number(grnForm.inventoryItemId),
          receivedQty: Number(grnForm.receivedQty),
          heatNumber: grnForm.heatNumber,
          alloyGrade: grnForm.alloyGrade,
        }),
      });
      setModal(null);
      setMsg({ type: 'success', text: 'GRN created with Heat Number Lot (Pending Incoming QC).' });
      load();
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  const approvePo = async (id: number) => {
    try {
      await apiFetch(`/purchase/orders/${id}/approve`, { method: 'POST' });
      setMsg({ type: 'success', text: 'Purchase Order approved.' });
      load();
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  return (
    <div>
      <PageHeader
        title="Purchase & Supplier Management"
        subtitle="Purchase Requisitions → PO Approval → Material Receiving (GRN) → Incoming QC"
        actionLabel={tab === 'grns' ? 'Record GRN' : 'New Purchase Order'}
        onAction={() => setModal(tab === 'grns' ? 'grn' : 'po')}
        onExport={() => exportToCsv(`brasstech-${tab}.csv`, tab === 'pos' ? pos : tab === 'grns' ? grns : suppliers)}
      />

      {msg && <AlertBanner type={msg.type} message={msg.text} />}

      <div className="mb-4 flex gap-2 border-b border-slate-200 pb-2">
        {(['pos', 'grns', 'prs', 'suppliers'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`rounded-lg px-3.5 py-1.5 text-sm font-semibold ${
              tab === t ? 'bg-[#0099d8] text-white' : 'text-slate-600 hover:bg-slate-200/70'
            }`}
          >
            {t === 'pos' ? 'Purchase Orders' : t === 'grns' ? 'GRN & Heat Lots' : t === 'prs' ? 'Requisitions' : 'Suppliers'}
          </button>
        ))}
      </div>

      {tab === 'pos' && (
        <DataTable
          data={pos}
          columns={[
            { key: 'po_number', header: 'PO #' },
            { key: 'supplier_name', header: 'Supplier' },
            { key: 'currency', header: 'Currency' },
            { key: 'total_amount', header: 'Total' },
            { key: 'expected_date', header: 'Expected', render: (r) => new Date(r.expected_date).toLocaleDateString() },
            { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
            {
              key: 'act',
              header: 'Action',
              render: (r) =>
                r.status !== 'APPROVED' ? (
                  <button
                    type="button"
                    onClick={() => approvePo(r.id)}
                    className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                  </button>
                ) : (
                  'Approved'
                ),
            },
          ]}
        />
      )}

      {tab === 'grns' && (
        <DataTable
          data={grns}
          columns={[
            { key: 'grn_number', header: 'GRN #' },
            { key: 'po_number', header: 'PO #' },
            { key: 'supplier_name', header: 'Supplier' },
            { key: 'item_name', header: 'Material' },
            { key: 'received_qty', header: 'Qty' },
            { key: 'heat_number', header: 'Heat Number' },
            { key: 'barcode_value', header: 'Barcode / QR' },
            { key: 'qc_status', header: 'QC Status', render: (r) => <StatusBadge status={r.qc_status} /> },
          ]}
        />
      )}

      {tab === 'prs' && (
        <DataTable
          data={prs}
          columns={[
            { key: 'pr_number', header: 'PR #' },
            { key: 'item_code', header: 'Item' },
            { key: 'quantity', header: 'Qty' },
            { key: 'required_date', header: 'Required By', render: (r) => new Date(r.required_date).toLocaleDateString() },
            { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          ]}
        />
      )}

      {tab === 'suppliers' && (
        <DataTable
          data={suppliers}
          columns={[
            { key: 'supplier_code', header: 'Code' },
            { key: 'legal_name', header: 'Supplier Name' },
            { key: 'category', header: 'Category' },
            { key: 'rating', header: 'Rating' },
            { key: 'lead_time_days', header: 'Lead Time (d)' },
            { key: 'approved_status', header: 'Status', render: (r) => <StatusBadge status={r.approved_status} /> },
          ]}
        />
      )}

      <Modal open={modal === 'po'} title="Create Purchase Order" onClose={() => setModal(null)}>
        <form onSubmit={createPo} className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Supplier</label>
            <select className="w-full rounded-lg border p-2 text-sm" value={poForm.supplierId} onChange={(e) => setPoForm({ ...poForm, supplierId: e.target.value })} required>
              <option value="">Select Supplier</option>
              {suppliers.map((s) => <option key={s.id} value={s.id}>{s.legal_name}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Material / Item</label>
            <select className="w-full rounded-lg border p-2 text-sm" value={poForm.inventoryItemId} onChange={(e) => setPoForm({ ...poForm, inventoryItemId: e.target.value })} required>
              <option value="">Select Material / Item</option>
              {items.map((i) => <option key={i.id} value={i.id}>{i.item_code} — {i.name}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Quantity</label>
              <input type="number" className="w-full rounded-lg border p-2 text-sm" placeholder="Qty" value={poForm.quantity} onChange={(e) => setPoForm({ ...poForm, quantity: e.target.value })} required />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Unit Rate (INR)</label>
              <input type="number" className="w-full rounded-lg border p-2 text-sm" placeholder="Rate" value={poForm.unitPrice} onChange={(e) => setPoForm({ ...poForm, unitPrice: e.target.value })} required />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Expected Date</label>
              <input type="date" className="w-full rounded-lg border p-2 text-sm" value={poForm.expectedDate} onChange={(e) => setPoForm({ ...poForm, expectedDate: e.target.value })} required />
            </div>
          </div>
          <button type="submit" className="w-full rounded-lg bg-[#0099d8] py-2 text-sm font-semibold text-white">Create PO</button>
        </form>
      </Modal>

      <Modal open={modal === 'grn'} title="Record Material Receiving (GRN)" onClose={() => setModal(null)}>
        <form onSubmit={createGrn} className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Purchase Order</label>
            <select className="w-full rounded-lg border p-2 text-sm" value={grnForm.poId} onChange={(e) => setGrnForm({ ...grnForm, poId: e.target.value })} required>
              <option value="">Select Purchase Order</option>
              {pos.map((p) => <option key={p.id} value={p.id}>{p.po_number} — {p.supplier_name}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Material / Item</label>
            <select className="w-full rounded-lg border p-2 text-sm" value={grnForm.inventoryItemId} onChange={(e) => setGrnForm({ ...grnForm, inventoryItemId: e.target.value })} required>
              <option value="">Select Item</option>
              {items.map((i) => <option key={i.id} value={i.id}>{i.item_code} — {i.name}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Received Quantity</label>
              <input type="number" className="w-full rounded-lg border p-2 text-sm" placeholder="Received Qty" value={grnForm.receivedQty} onChange={(e) => setGrnForm({ ...grnForm, receivedQty: e.target.value })} required />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Heat Number</label>
              <input className="w-full rounded-lg border p-2 text-sm" placeholder="e.g. HT-CW614N-9901" value={grnForm.heatNumber} onChange={(e) => setGrnForm({ ...grnForm, heatNumber: e.target.value })} required />
            </div>
          </div>
          <button type="submit" className="w-full rounded-lg bg-[#0099d8] py-2 text-sm font-semibold text-white">Generate GRN &amp; Lot Barcode</button>
        </form>
      </Modal>
    </div>
  );
}
