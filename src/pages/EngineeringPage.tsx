import React, { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { AlertBanner, DataTable, Modal, PageHeader, StatusBadge } from '../components/Ui';

export function EngineeringPage() {
  const [tab, setTab] = useState<'boms' | 'routings' | 'ecrs'>('boms');
  const [boms, setBoms] = useState<any[]>([]);
  const [routings, setRoutings] = useState<any[]>([]);
  const [ecrs, setEcrs] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState<{ type: 'error' | 'success'; text: string } | null>(null);
  const [ecrForm, setEcrForm] = useState({ productId: '', reason: '', proposedChange: '' });

  const load = async () => {
    try {
      const [b, rt, e, p] = await Promise.all([
        apiFetch<any[]>('/engineering/boms'),
        apiFetch<any[]>('/engineering/routings'),
        apiFetch<any[]>('/engineering/ecrs'),
        apiFetch<any[]>('/engineering/products'),
      ]);
      setBoms(b);
      setRoutings(rt);
      setEcrs(e);
      setProducts(p);
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  useEffect(() => {
    load();
  }, []);

  const createEcr = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/engineering/ecrs', {
        method: 'POST',
        body: JSON.stringify({ ...ecrForm, productId: Number(ecrForm.productId) }),
      });
      setOpen(false);
      setMsg({ type: 'success', text: 'Engineering Change Request submitted.' });
      load();
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  const approveEcr = async (id: number) => {
    try {
      await apiFetch(`/engineering/ecrs/${id}/approve`, { method: 'POST' });
      setMsg({ type: 'success', text: 'ECR approved.' });
      load();
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  return (
    <div>
      <PageHeader
        title="Engineering & PLM"
        subtitle="BOMs, Multi-Operation Manufacturing Routings & Engineering Change Requests"
        actionLabel="New ECR"
        onAction={() => setOpen(true)}
      />

      {msg && <AlertBanner type={msg.type} message={msg.text} />}

      <div className="mb-4 flex gap-2 border-b border-slate-200 pb-2">
        {(['boms', 'routings', 'ecrs'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`rounded-lg px-3.5 py-1.5 text-sm font-semibold uppercase ${
              tab === t ? 'bg-[#0099d8] text-white' : 'text-slate-600 hover:bg-slate-200/70'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'boms' && (
        <DataTable
          data={boms}
          columns={[
            { key: 'bom_code', header: 'BOM Code' },
            { key: 'product_code', header: 'Product Code' },
            { key: 'product_name', header: 'Product Name' },
            { key: 'revision', header: 'Rev' },
            { key: 'items', header: 'Materials', render: (r) => `${r.items?.length || 0} item(s)` },
          ]}
        />
      )}

      {tab === 'routings' && (
        <DataTable
          data={routings}
          columns={[
            { key: 'routing_code', header: 'Routing Code' },
            { key: 'product_code', header: 'Product' },
            {
              key: 'operations',
              header: 'Process Sequence',
              render: (r) =>
                (r.operations || [])
                  .map((o: any) => `${o.seq_no}:${o.process_name}`)
                  .join(' → '),
            },
          ]}
        />
      )}

      {tab === 'ecrs' && (
        <DataTable
          data={ecrs}
          columns={[
            { key: 'ecr_number', header: 'ECR #' },
            { key: 'product_code', header: 'Product' },
            { key: 'reason', header: 'Reason' },
            { key: 'proposed_change', header: 'Proposed Change' },
            { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
            {
              key: 'action',
              header: 'Approval',
              render: (r) =>
                r.status !== 'APPROVED' ? (
                  <button
                    type="button"
                    onClick={() => approveEcr(r.id)}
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

      <Modal open={open} title="Submit Engineering Change Request" onClose={() => setOpen(false)}>
        <form onSubmit={createEcr} className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Product</label>
            <select className="w-full rounded-lg border p-2 text-sm" value={ecrForm.productId} onChange={(e) => setEcrForm({ ...ecrForm, productId: e.target.value })} required>
              <option value="">Select Product</option>
              {products.map((p) => <option key={p.id} value={p.id}>{p.product_code} — {p.name}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Reason for Change</label>
            <input className="w-full rounded-lg border p-2 text-sm" placeholder="Reason for Change" value={ecrForm.reason} onChange={(e) => setEcrForm({ ...ecrForm, reason: e.target.value })} required />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Proposed Engineering Change</label>
            <textarea className="w-full rounded-lg border p-2 text-sm" rows={3} placeholder="Describe proposed drawing / routing / tolerance change" value={ecrForm.proposedChange} onChange={(e) => setEcrForm({ ...ecrForm, proposedChange: e.target.value })} required />
          </div>
          <button type="submit" className="w-full rounded-lg bg-[#0099d8] py-2 text-sm font-semibold text-white">Submit ECR</button>
        </form>
      </Modal>
    </div>
  );
}
