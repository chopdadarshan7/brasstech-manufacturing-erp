import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Boxes,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Factory,
  FileText,
  GitBranch,
  Package,
  Printer,
  Search,
  Truck,
} from 'lucide-react';
import { apiFetch, exportToCsv } from '../lib/api';
import { AlertBanner, PageHeader, StatCard, StatusBadge } from '../components/Ui';

export function OrderTraceabilityPage() {
  const [dash, setDash] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [timeline, setTimeline] = useState<any>(null);
  const [error, setError] = useState('');

  const loadDashboard = async () => {
    try {
      const d = await apiFetch('/traceability/dashboard');
      setDash(d);
    } catch (e: any) {
      setError(e.message);
    }
  };

  const loadOrders = async () => {
    try {
      const params = new URLSearchParams({ page: String(page), limit: '10' });
      if (q) params.set('q', q);
      if (statusFilter) params.set('status', statusFilter);
      if (fromDate) params.set('fromDate', fromDate);
      if (toDate) params.set('toDate', toDate);
      const res = await apiFetch<{ data: any[]; total: number }>(`/traceability/orders?${params.toString()}`);
      setOrders(res.data);
      setTotal(res.total);
    } catch (e: any) {
      setError(e.message);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  useEffect(() => {
    loadOrders();
  }, [page, q, statusFilter, fromDate, toDate]);

  const openTimeline = async (soId: number) => {
    try {
      const res = await apiFetch(`/traceability/orders/${soId}`);
      setTimeline(res);
    } catch (e: any) {
      setError(e.message);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="End-to-End Order Traceability"
        subtitle="Track every order from Lead & Customer PO → Engineering → Raw Material Heat Lot → Production → QA → Subcontract → Dispatch → Invoice"
        onExport={() => exportToCsv('brasstech-order-traceability.csv', orders)}
        extra={
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <Printer className="h-4 w-4" /> Print / PDF
          </button>
        }
      />

      {error && <AlertBanner type="error" message={error} />}

      {dash && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          <StatCard label="Total Orders" value={dash.total_orders} hint={`${dash.orders_in_progress} In Progress`} icon={Package} accent="cyan" />
          <StatCard label="Completed / Delayed" value={`${dash.completed_orders} / ${dash.delayed_orders}`} hint={`${dash.on_time_delivery_rate}% On-Time`} icon={Clock} accent={dash.delayed_orders > 0 ? 'amber' : 'emerald'} />
          <StatCard label="Awaiting Material / QA" value={`${dash.awaiting_material} / ${dash.awaiting_qa}`} hint="Material or QA gate" icon={AlertTriangle} accent="amber" />
          <StatCard label="Ready / Partial Dispatch" value={`${dash.ready_for_dispatch} / ${dash.partially_dispatched}`} hint="Released for shipping" icon={Truck} accent="cyan" />
          <StatCard label="Pending Delivery" value={dash.pending_delivery} hint="Open customer lines" icon={CheckCircle2} accent="slate" />
        </div>
      )}

      {/* Search & Filter Bar */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="flex flex-wrap items-center gap-3 border-b border-slate-200 p-4 no-print">
          <div className="relative flex-1 min-w-[260px]">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={q}
              onChange={(e) => { setPage(1); setQ(e.target.value); }}
              placeholder="Search SO #, Customer PO #, Customer, Product, Drawing #, Prod Order #, Job Card #, Heat/Batch #, Dispatch #, Invoice #..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-9 pr-3 text-sm"
            />
          </div>
          <select value={statusFilter} onChange={(e) => { setPage(1); setStatusFilter(e.target.value); }} className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm">
            <option value="">All Order Statuses</option>
            {['CONFIRMED', 'IN_PRODUCTION', 'DISPATCHED', 'COMPLETED'].map((s) => (
              <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
            ))}
          </select>
          <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm" />
          <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm" />
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50">
              <tr>
                {['SO Number', 'Customer PO #', 'Customer', 'Products / Drawing', 'Ordered / Dispatched', 'Delivery Date', 'Order Status', 'Payment', 'Trace'].map((h) => (
                  <th key={h} className="whitespace-nowrap px-4 py-3 text-left text-xs font-semibold uppercase text-slate-600">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map((o) => (
                <tr key={o.id} className={`hover:bg-slate-50 ${timeline?.salesOrder?.id === o.id ? 'bg-sky-50/70' : ''}`}>
                  <td className="px-4 py-3 font-mono text-xs font-bold text-slate-900">{o.so_number}</td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-600">{o.customer_po_number || '—'}</td>
                  <td className="px-4 py-3 font-medium">{o.customer_name}</td>
                  <td className="px-4 py-3 text-xs text-slate-600">{o.product_codes} {o.drawing_numbers ? `(${o.drawing_numbers})` : ''}</td>
                  <td className="px-4 py-3 text-xs">{o.ordered_qty} / {o.dispatched_qty} pcs</td>
                  <td className="px-4 py-3 text-xs">{new Date(o.delivery_date).toLocaleDateString()}</td>
                  <td className="px-4 py-3"><StatusBadge status={o.status} /></td>
                  <td className="px-4 py-3"><StatusBadge status={o.payment_status || 'UNPAID'} /></td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => openTimeline(o.id)}
                      className="inline-flex items-center gap-1 rounded bg-[#0099d8] px-2.5 py-1 text-xs font-semibold text-white"
                    >
                      <GitBranch className="h-3.5 w-3.5" /> Trace
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-xs text-slate-600">
          <span>Showing {orders.length} of {total} orders</span>
          <div className="flex gap-2">
            <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="rounded border px-2.5 py-1 disabled:opacity-50">Prev</button>
            <span className="px-2 py-1">Page {page}</span>
            <button type="button" disabled={page * 10 >= total} onClick={() => setPage((p) => p + 1)} className="rounded border px-2.5 py-1 disabled:opacity-50">Next</button>
          </div>
        </div>
      </div>

      {/* 16-Stage Order Tracking Timeline */}
      {timeline && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
          <div className="flex flex-wrap items-center justify-between border-b border-slate-200 pb-4">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Order Traceability Timeline: {timeline.salesOrder.so_number}
              </h3>
              <p className="text-xs text-slate-500">
                Customer: {timeline.salesOrder.customer_name} • Customer PO: {timeline.salesOrder.customer_po_number || 'N/A'} • Delivery: {new Date(timeline.salesOrder.delivery_date).toLocaleDateString()}
              </p>
            </div>
            <StatusBadge status={timeline.salesOrder.status} />
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {/* Commercial Stage */}
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-2">
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase text-[#0099d8]"><FileText className="h-4 w-4" /> 1–4. Lead → Quote → Customer PO → SO</p>
              <p className="text-xs"><strong>Lead:</strong> {timeline.lead ? `${timeline.lead.lead_number} (${timeline.lead.lead_source})` : 'Direct Inquiry'}</p>
              <p className="text-xs"><strong>Quotation:</strong> {timeline.quotation ? `${timeline.quotation.quote_number} (${timeline.quotation.status})` : 'Direct SO'}</p>
              <p className="text-xs"><strong>Items:</strong> {timeline.items.map((i: any) => `${i.product_code} (${i.drawing_number} ${i.current_revision}) x ${i.ordered_qty}`).join(', ')}</p>
            </div>

            {/* Material & GRN Stage */}
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-2">
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase text-[#0099d8]"><Boxes className="h-4 w-4" /> 5–7. Material, GRN &amp; Heat Lots</p>
              {timeline.productionOrders.length === 0 ? (
                <p className="text-xs text-slate-500">No production orders linked yet.</p>
              ) : (
                timeline.productionOrders.map((p: any) => (
                  <div key={p.id} className="text-xs border-b border-slate-200 pb-1 last:border-0">
                    <strong>Lot:</strong> {p.lot_number || 'Pending'} • <strong>Heat:</strong> {p.heat_number || '—'}<br />
                    <strong>Supplier:</strong> {p.material_supplier_name || '—'}
                  </div>
                ))
              )}
              {timeline.grns.map((g: any) => (
                <p key={g.id} className="text-xs text-slate-600">GRN: {g.grn_number} (PO: {g.po_number}) — {g.received_qty} kg</p>
              ))}
            </div>

            {/* Production & Job Cards */}
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-2">
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase text-[#0099d8]"><Factory className="h-4 w-4" /> 8. Production &amp; Job Cards</p>
              {timeline.productionOrders.map((p: any) => (
                <p key={p.id} className="text-xs font-semibold">{p.po_prod_number}: {p.completed_qty}/{p.planned_qty} good ({p.rejected_qty} rej) [{p.status}]</p>
              ))}
              {timeline.jobCards.map((j: any) => (
                <p key={j.id} className="text-xs text-slate-600">{j.job_card_number} ({j.process_name}) • {j.machine_code || 'Unassigned'} • {j.shift_code} • Good: {j.good_qty}</p>
              ))}
            </div>

            {/* Quality & Subcontracting */}
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-2">
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase text-[#0099d8]"><ClipboardCheck className="h-4 w-4" /> 9–11. Quality, NCR &amp; Subcontracting</p>
              {timeline.inspections.length === 0 ? (
                <p className="text-xs text-slate-500">No inspections recorded yet.</p>
              ) : (
                timeline.inspections.map((ir: any) => (
                  <p key={ir.id} className="text-xs">{ir.inspection_number} ({ir.inspection_type}): <strong>{ir.result}</strong> {ir.qa_released ? '✓ QA Released' : ''}</p>
                ))
              )}
              {timeline.subcontracting.map((sc: any) => (
                <p key={sc.id} className="text-xs text-slate-600">Plating {sc.challan_number} ({sc.plating_type}) @ {sc.vendor_name}: {sc.qty_received}/{sc.qty_sent} [{sc.status}]</p>
              ))}
              {timeline.ncrs.map((n: any) => (
                <p key={n.id} className="text-xs text-rose-700">NCR {n.ncr_number}: {n.defect_description} ({n.affected_qty} pcs)</p>
              ))}
            </div>

            {/* Packing, Dispatch & Delivery */}
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-2">
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase text-[#0099d8]"><Truck className="h-4 w-4" /> 12–14. Packing, Dispatch &amp; Delivery</p>
              {timeline.dispatches.length === 0 ? (
                <p className="text-xs text-slate-500">No dispatches yet.</p>
              ) : (
                timeline.dispatches.map((d: any) => (
                  <div key={d.id} className="text-xs border-b border-slate-200 pb-1 last:border-0">
                    <strong>{d.dispatch_number}</strong> • Pkg: {d.packing_list_number} ({d.box_numbers || 'Boxes'})<br />
                    Qty: {d.quantity_dispatched} pcs • {d.carrier_name || 'Carrier'} • {d.status}
                  </div>
                ))
              )}
            </div>

            {/* Finance & Audit */}
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-2">
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase text-[#0099d8]"><FileText className="h-4 w-4" /> 15–16. Invoices &amp; Audit History</p>
              {timeline.invoices.length === 0 ? (
                <p className="text-xs text-slate-500">No invoices generated yet.</p>
              ) : (
                timeline.invoices.map((inv: any) => (
                  <p key={inv.id} className="text-xs"><strong>{inv.invoice_number}</strong>: {inv.paid_amount}/{inv.total_amount} {inv.currency} [{inv.status}]</p>
                ))
              )}
              <div className="max-h-24 overflow-y-auto space-y-1 pt-1">
                {timeline.auditLogs.map((a: any) => (
                  <p key={a.id} className="text-[11px] text-slate-500">{a.username}: {a.action} ({new Date(a.created_at).toLocaleDateString()})</p>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
