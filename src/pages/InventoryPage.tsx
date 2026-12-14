import React, { useEffect, useState } from 'react';
import { QrCode } from 'lucide-react';
import { apiFetch, exportToCsv } from '../lib/api';
import { AlertBanner, DataTable, Modal, PageHeader, StatusBadge } from '../components/Ui';

export function InventoryPage() {
  const [tab, setTab] = useState<'lots' | 'items' | 'txns'>('lots');
  const [items, setItems] = useState<any[]>([]);
  const [lots, setLots] = useState<any[]>([]);
  const [txns, setTxns] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState<{ type: 'error' | 'success'; text: string } | null>(null);
  const [issueForm, setIssueForm] = useState({ materialLotId: '', quantity: '50', remarks: '' });

  const load = async () => {
    try {
      const [it, lt, tx] = await Promise.all([
        apiFetch<any[]>('/inventory/items'),
        apiFetch<any[]>('/inventory/lots'),
        apiFetch<any[]>('/inventory/transactions'),
      ]);
      setItems(it);
      setLots(lt);
      setTxns(tx);
    } catch (e: any) {
      setMsg({ type: 'error', text: e.message });
    }
  };

  useEffect(() => {
    load();
  }, []);

  const issueMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/inventory/issue', {
        method: 'POST',
        body: JSON.stringify({
          materialLotId: Number(issueForm.materialLotId),
          quantity: Number(issueForm.quantity),
          remarks: issueForm.remarks,
        }),
      });
      setOpen(false);
      setMsg({ type: 'success', text: 'Material issued to production and ledger updated.' });
      load();
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  return (
    <div>
      <PageHeader
        title="Inventory & Warehouse Management"
        subtitle="Heat-Number Traceable Material Lots, Barcode/QR Labels & Stock Ledger"
        actionLabel="Issue Material"
        onAction={() => setOpen(true)}
        onExport={() => exportToCsv(`brasstech-inventory-${tab}.csv`, tab === 'lots' ? lots : items)}
      />

      {msg && <AlertBanner type={msg.type} message={msg.text} />}

      <div className="mb-4 flex gap-2 border-b border-slate-200 pb-2">
        {(['lots', 'items', 'txns'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`rounded-lg px-3.5 py-1.5 text-sm font-semibold ${
              tab === t ? 'bg-[#0099d8] text-white' : 'text-slate-600 hover:bg-slate-200/70'
            }`}
          >
            {t === 'lots' ? 'Heat Lots & Barcodes' : t === 'items' ? 'Stock Items' : 'Transactions'}
          </button>
        ))}
      </div>

      {tab === 'lots' && (
        <DataTable
          data={lots}
          columns={[
            { key: 'lot_number', header: 'Lot #' },
            { key: 'heat_number', header: 'Heat Number' },
            { key: 'alloy_grade', header: 'Alloy' },
            { key: 'item_name', header: 'Item' },
            { key: 'available_qty', header: 'Available' },
            {
              key: 'barcode_value',
              header: 'Barcode / QR',
              render: (r) => (
                <span className="inline-flex items-center gap-1 font-mono text-xs text-slate-700">
                  <QrCode className="h-3.5 w-3.5 text-[#0099d8]" />
                  {r.barcode_value}
                </span>
              ),
            },
            { key: 'qc_status', header: 'QC Status', render: (r) => <StatusBadge status={r.qc_status} /> },
          ]}
        />
      )}

      {tab === 'items' && (
        <DataTable
          data={items}
          columns={[
            { key: 'item_code', header: 'Item Code' },
            { key: 'name', header: 'Item Name' },
            { key: 'category', header: 'Category' },
            { key: 'current_stock', header: 'Current Stock' },
            { key: 'reorder_level', header: 'Reorder Level' },
            { key: 'uom', header: 'UOM' },
            { key: 'warehouse_name', header: 'Warehouse' },
          ]}
        />
      )}

      {tab === 'txns' && (
        <DataTable
          data={txns}
          columns={[
            { key: 'txn_type', header: 'Type', render: (r) => <StatusBadge status={r.txn_type} /> },
            { key: 'item_name', header: 'Item' },
            { key: 'heat_number', header: 'Heat #' },
            { key: 'quantity', header: 'Qty' },
            { key: 'performed_by_name', header: 'User' },
            { key: 'created_at', header: 'Timestamp', render: (r) => new Date(r.created_at).toLocaleString() },
          ]}
        />
      )}

      <Modal open={open} title="Issue Material Lot to Production" onClose={() => setOpen(false)}>
        <form onSubmit={issueMaterial} className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Material Lot (QA Approved Only)</label>
            <select className="w-full rounded-lg border p-2 text-sm" value={issueForm.materialLotId} onChange={(e) => setIssueForm({ ...issueForm, materialLotId: e.target.value })} required>
              <option value="">Select Material Lot (Approved Only)</option>
              {lots.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.heat_number} — {l.item_name} ({l.available_qty} {l.uom}) [{l.qc_status}]
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Quantity to Issue</label>
            <input type="number" className="w-full rounded-lg border p-2 text-sm" placeholder="Quantity to Issue" value={issueForm.quantity} onChange={(e) => setIssueForm({ ...issueForm, quantity: e.target.value })} required />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Remarks / Production Order Ref</label>
            <input className="w-full rounded-lg border p-2 text-sm" placeholder="Remarks / Production Order Ref" value={issueForm.remarks} onChange={(e) => setIssueForm({ ...issueForm, remarks: e.target.value })} />
          </div>
          <button type="submit" className="w-full rounded-lg bg-[#0099d8] py-2 text-sm font-semibold text-white">Confirm Material Issue</button>
        </form>
      </Modal>
    </div>
  );
}
