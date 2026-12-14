import React, { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { apiFetch, exportToCsv } from '../lib/api';
import { AlertBanner, DataTable, Modal, PageHeader, StatusBadge } from '../components/Ui';

export function QualityPage() {
  const [tab, setTab] = useState<'inspections' | 'ncrs' | 'calibration' | 'traceability'>('inspections');
  const [inspections, setInspections] = useState<any[]>([]);
  const [ncrs, setNcrs] = useState<any[]>([]);
  const [gauges, setGauges] = useState<any[]>([]);
  const [lots, setLots] = useState<any[]>([]);
  const [prodOrders, setProdOrders] = useState<any[]>([]);
  const [heatQuery, setHeatQuery] = useState('HT-CW614N-8841');
  const [traceResult, setTraceResult] = useState<any>(null);
  const [modal, setModal] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ type: 'error' | 'success'; text: string } | null>(null);

  const [insForm, setInsForm] = useState({
    inspectionType: 'FINAL',
    referenceType: 'PRODUCTION_ORDER',
    referenceId: '',
    materialLotId: '',
    inspectedQty: '100',
    passedQty: '100',
    failedQty: '0',
    readingsSummary: 'CMM & Profile Projector verified within ±0.01 mm',
    result: 'PASSED',
  });
  const [ncrForm, setNcrForm] = useState({ materialLotId: '', defectDescription: '', affectedQty: '5', rootCause: '', capaAction: '', disposition: 'REWORK' });

  const load = async () => {
    try {
      const [ins, nc, cal, lt, po] = await Promise.all([
        apiFetch<any[]>('/quality/inspections'),
        apiFetch<any[]>('/quality/ncrs'),
        apiFetch<any[]>('/quality/calibration'),
        apiFetch<any[]>('/inventory/lots'),
        apiFetch<any[]>('/production/orders'),
      ]);
      setInspections(ins);
      setNcrs(nc);
      setGauges(cal);
      setLots(lt);
      setProdOrders(po);
    } catch (e: any) {
      setMsg({ type: 'error', text: e.message });
    }
  };

  useEffect(() => {
    load();
  }, []);

  const searchTraceability = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!heatQuery.trim()) return;
    try {
      const res = await apiFetch(`/quality/traceability/${encodeURIComponent(heatQuery.trim())}`);
      setTraceResult(res);
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  const recordInspection = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/quality/inspections', {
        method: 'POST',
        body: JSON.stringify({
          ...insForm,
          referenceId: Number(insForm.referenceId),
          materialLotId: insForm.materialLotId ? Number(insForm.materialLotId) : null,
          inspectedQty: Number(insForm.inspectedQty),
          passedQty: Number(insForm.passedQty),
          failedQty: Number(insForm.failedQty),
        }),
      });
      setModal(null);
      setMsg({ type: 'success', text: 'Inspection recorded and QA release status updated.' });
      load();
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  const createNcr = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/quality/ncrs', {
        method: 'POST',
        body: JSON.stringify({
          ...ncrForm,
          materialLotId: ncrForm.materialLotId ? Number(ncrForm.materialLotId) : null,
          affectedQty: Number(ncrForm.affectedQty),
        }),
      });
      setModal(null);
      setMsg({ type: 'success', text: 'NCR / CAPA logged.' });
      load();
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  return (
    <div>
      <PageHeader
        title="Quality Control, Metrology & Traceability"
        subtitle="IATF 16949 / ISO 9001 • Mitutoyo CMM, Contracer, AMETEK Spectro, NCR/CAPA & Heat-Number Traceability"
        actionLabel={tab === 'ncrs' ? 'Log NCR / CAPA' : 'Record Inspection'}
        onAction={() => setModal(tab === 'ncrs' ? 'ncr' : 'ins')}
        onExport={() => exportToCsv('brasstech-inspections.csv', inspections)}
      />

      {msg && <AlertBanner type={msg.type} message={msg.text} />}

      <div className="mb-4 flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        {(['inspections', 'ncrs', 'calibration', 'traceability'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`rounded-lg px-3.5 py-1.5 text-sm font-semibold capitalize ${
              tab === t ? 'bg-[#0099d8] text-white' : 'text-slate-600 hover:bg-slate-200/70'
            }`}
          >
            {t === 'ncrs' ? 'NCR & CAPA' : t === 'traceability' ? 'Heat Traceability' : t}
          </button>
        ))}
      </div>

      {tab === 'inspections' && (
        <DataTable
          data={inspections}
          columns={[
            { key: 'inspection_number', header: 'Inspection #' },
            { key: 'inspection_type', header: 'Stage' },
            { key: 'reference_type', header: 'Ref Type' },
            { key: 'heat_number', header: 'Heat #' },
            { key: 'inspected_qty', header: 'Inspected' },
            { key: 'passed_qty', header: 'Passed' },
            { key: 'result', header: 'Result', render: (r) => <StatusBadge status={r.result} /> },
            { key: 'qa_released', header: 'QA Release', render: (r) => (r.qa_released ? 'RELEASED' : 'BLOCKED') },
          ]}
        />
      )}

      {tab === 'ncrs' && (
        <DataTable
          data={ncrs}
          columns={[
            { key: 'ncr_number', header: 'NCR #' },
            { key: 'heat_number', header: 'Heat #' },
            { key: 'defect_description', header: 'Defect' },
            { key: 'affected_qty', header: 'Qty' },
            { key: 'disposition', header: 'Disposition' },
            { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          ]}
        />
      )}

      {tab === 'calibration' && (
        <DataTable
          data={gauges}
          columns={[
            { key: 'gauge_code', header: 'Gauge ID' },
            { key: 'name', header: 'Equipment' },
            { key: 'equipment_type', header: 'Type' },
            { key: 'last_calibrated', header: 'Last Calibrated', render: (r) => new Date(r.last_calibrated).toLocaleDateString() },
            { key: 'next_due_date', header: 'Next Due', render: (r) => new Date(r.next_due_date).toLocaleDateString() },
            { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          ]}
        />
      )}

      {tab === 'traceability' && (
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
          <form onSubmit={searchTraceability} className="flex gap-2">
            <div className="relative flex-1 max-w-md">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={heatQuery}
                onChange={(e) => setHeatQuery(e.target.value)}
                placeholder="Enter Heat Number or Lot # (e.g. HT-CW614N-8841)"
                className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm"
              />
            </div>
            <button type="submit" className="rounded-lg bg-[#0099d8] px-4 py-2 text-sm font-semibold text-white">
              Trace Forward &amp; Backward
            </button>
          </form>

          {traceResult && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-lg border p-3">
                <h4 className="mb-2 text-xs font-bold uppercase text-slate-500">Material Lots ({traceResult.lots.length})</h4>
                {traceResult.lots.map((l: any) => (
                  <p key={l.id} className="text-sm">{l.lot_number} • Heat: <strong>{l.heat_number}</strong> • {l.supplier_name} ({l.qc_status})</p>
                ))}
              </div>
              <div className="rounded-lg border p-3">
                <h4 className="mb-2 text-xs font-bold uppercase text-slate-500">Production Orders ({traceResult.productionOrders.length})</h4>
                {traceResult.productionOrders.map((p: any) => (
                  <p key={p.id} className="text-sm">{p.po_prod_number} • {p.product_code} • SO: {p.so_number}</p>
                ))}
              </div>
              <div className="rounded-lg border p-3">
                <h4 className="mb-2 text-xs font-bold uppercase text-slate-500">Inspections ({traceResult.inspections.length})</h4>
                {traceResult.inspections.map((i: any) => (
                  <p key={i.id} className="text-sm">{i.inspection_number} ({i.inspection_type}) — {i.result}</p>
                ))}
              </div>
              <div className="rounded-lg border p-3">
                <h4 className="mb-2 text-xs font-bold uppercase text-slate-500">Customer Dispatches ({traceResult.dispatches.length})</h4>
                {traceResult.dispatches.map((d: any) => (
                  <p key={d.id} className="text-sm">{d.dispatch_number} → {d.customer_name} ({d.quantity_dispatched} pcs)</p>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <Modal open={modal === 'ins'} title="Record Quality Inspection & Release" onClose={() => setModal(null)}>
        <form onSubmit={recordInspection} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Inspection Stage</label>
              <select className="w-full rounded-lg border p-2 text-sm" value={insForm.inspectionType} onChange={(e) => setInsForm({ ...insForm, inspectionType: e.target.value })}>
                <option value="INCOMING">Incoming Material</option>
                <option value="FIRST_OFF">First-Off Approval</option>
                <option value="IN_PROCESS">In-Process</option>
                <option value="FINAL">Final QA Release</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Reference Type</label>
              <select className="w-full rounded-lg border p-2 text-sm" value={insForm.referenceType} onChange={(e) => setInsForm({ ...insForm, referenceType: e.target.value })}>
                <option value="PRODUCTION_ORDER">Production Order</option>
                <option value="GRN">GRN (Incoming)</option>
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Reference Record</label>
            <select className="w-full rounded-lg border p-2 text-sm" value={insForm.referenceId} onChange={(e) => setInsForm({ ...insForm, referenceId: e.target.value })} required>
              <option value="">Select Reference Record</option>
              {prodOrders.map((p) => <option key={p.id} value={p.id}>{p.po_prod_number} — {p.product_code}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Material Heat Lot (Optional)</label>
            <select className="w-full rounded-lg border p-2 text-sm" value={insForm.materialLotId} onChange={(e) => setInsForm({ ...insForm, materialLotId: e.target.value })}>
              <option value="">Link Material Lot (Optional)</option>
              {lots.map((l) => <option key={l.id} value={l.id}>{l.heat_number} ({l.qc_status})</option>)}
            </select>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Inspected Qty</label>
              <input type="number" className="w-full rounded-lg border p-2 text-sm" placeholder="Inspected" value={insForm.inspectedQty} onChange={(e) => setInsForm({ ...insForm, inspectedQty: e.target.value })} required />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Passed Qty</label>
              <input type="number" className="w-full rounded-lg border p-2 text-sm" placeholder="Passed" value={insForm.passedQty} onChange={(e) => setInsForm({ ...insForm, passedQty: e.target.value })} required />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">QA Result</label>
              <select className="w-full rounded-lg border p-2 text-sm" value={insForm.result} onChange={(e) => setInsForm({ ...insForm, result: e.target.value })}>
                <option value="PASSED">PASSED (Release)</option>
                <option value="HOLD">HOLD</option>
                <option value="REJECTED">REJECTED</option>
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Readings &amp; Metrology Summary</label>
            <textarea className="w-full rounded-lg border p-2 text-sm" rows={2} value={insForm.readingsSummary} onChange={(e) => setInsForm({ ...insForm, readingsSummary: e.target.value })} />
          </div>
          <button type="submit" className="w-full rounded-lg bg-[#0099d8] py-2 text-sm font-semibold text-white">Save Inspection</button>
        </form>
      </Modal>

      <Modal open={modal === 'ncr'} title="Log Non-Conformance Report (NCR)" onClose={() => setModal(null)}>
        <form onSubmit={createNcr} className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Material Lot (Optional)</label>
            <select className="w-full rounded-lg border p-2 text-sm" value={ncrForm.materialLotId} onChange={(e) => setNcrForm({ ...ncrForm, materialLotId: e.target.value })}>
              <option value="">Select Material Lot (Optional)</option>
              {lots.map((l) => <option key={l.id} value={l.id}>{l.heat_number}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Defect Description</label>
            <input className="w-full rounded-lg border p-2 text-sm" placeholder="Describe non-conformance" value={ncrForm.defectDescription} onChange={(e) => setNcrForm({ ...ncrForm, defectDescription: e.target.value })} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Affected Quantity</label>
              <input type="number" className="w-full rounded-lg border p-2 text-sm" placeholder="Affected Qty" value={ncrForm.affectedQty} onChange={(e) => setNcrForm({ ...ncrForm, affectedQty: e.target.value })} required />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Disposition</label>
              <select className="w-full rounded-lg border p-2 text-sm" value={ncrForm.disposition} onChange={(e) => setNcrForm({ ...ncrForm, disposition: e.target.value })}>
                <option value="REWORK">Rework</option>
                <option value="SCRAP">Scrap</option>
                <option value="RETURN_TO_VENDOR">Return to Vendor</option>
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">CAPA Action</label>
            <input className="w-full rounded-lg border p-2 text-sm" placeholder="Corrective & Preventive Action" value={ncrForm.capaAction} onChange={(e) => setNcrForm({ ...ncrForm, capaAction: e.target.value })} />
          </div>
          <button type="submit" className="w-full rounded-lg bg-[#0099d8] py-2 text-sm font-semibold text-white">Submit NCR</button>
        </form>
      </Modal>
    </div>
  );
}
