import React, { useEffect, useRef, useState } from 'react';
import {
  CalendarClock,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileText,
  GripVertical,
  LayoutGrid,
  List,
  Paperclip,
  PhoneCall,
  Printer,
  Search,
  TrendingUp,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { apiFetch, exportToCsv } from '../lib/api';
import { AlertBanner, Modal, PageHeader, StatCard, StatusBadge } from '../components/Ui';

const SOURCES = ['WEBSITE', 'EMAIL', 'PHONE', 'WHATSAPP', 'EXHIBITION', 'REFERRAL', 'SOCIAL_MEDIA'];
const STAGES: Array<{ key: string; label: string; accent: string }> = [
  { key: 'NEW', label: 'New Enquiries', accent: 'border-t-[#0099d8]' },
  { key: 'CONTACTED', label: 'Contacted', accent: 'border-t-amber-500' },
  { key: 'QUALIFIED', label: 'Qualified', accent: 'border-t-indigo-500' },
  { key: 'QUOTATION_SENT', label: 'Quotation Sent', accent: 'border-t-purple-500' },
  { key: 'NEGOTIATION', label: 'Negotiation', accent: 'border-t-orange-500' },
  { key: 'CONVERTED', label: 'Converted', accent: 'border-t-emerald-500' },
  { key: 'LOST', label: 'Lost', accent: 'border-t-rose-500' },
];

export function LeadsPage() {
  const [viewMode, setViewMode] = useState<'board' | 'table'>('board');
  const [dash, setDash] = useState<any>(null);
  const [leads, setLeads] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [team, setTeam] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);

  // Filters
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sourceFilter, setSourceFilter] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  // Drag & Drop state
  const [draggedLead, setDraggedLead] = useState<any>(null);
  const [dragOverStage, setDragOverStage] = useState<string | null>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const scrollRafRef = useRef<number | null>(null);
  const scrollDirRef = useRef<-1 | 0 | 1>(0);

  const stopAutoScroll = () => {
    scrollDirRef.current = 0;
    if (scrollRafRef.current !== null) {
      cancelAnimationFrame(scrollRafRef.current);
      scrollRafRef.current = null;
    }
  };

  const startAutoScroll = (dir: -1 | 1) => {
    if (scrollDirRef.current === dir && scrollRafRef.current !== null) return;
    stopAutoScroll();
    scrollDirRef.current = dir;
    const step = () => {
      if (!boardRef.current || scrollDirRef.current === 0) return;
      boardRef.current.scrollLeft += scrollDirRef.current * 10;
      scrollRafRef.current = requestAnimationFrame(step);
    };
    scrollRafRef.current = requestAnimationFrame(step);
  };

  const handleBoardDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!boardRef.current || !draggedLead) return;
    const rect = boardRef.current.getBoundingClientRect();
    const edgeThreshold = 110;
    if (e.clientX - rect.left < edgeThreshold) {
      startAutoScroll(-1);
    } else if (rect.right - e.clientX < edgeThreshold) {
      startAutoScroll(1);
    } else {
      stopAutoScroll();
    }
  };

  // Modals & Detail
  const [modal, setModal] = useState<'create' | 'detail' | 'quote' | 'lost' | null>(null);
  const [pendingLostLead, setPendingLostLead] = useState<any>(null);
  const [selected, setSelected] = useState<any>(null);
  const [msg, setMsg] = useState<{ type: 'error' | 'success'; text: string } | null>(null);

  const [form, setForm] = useState({
    companyName: '',
    contactPerson: '',
    phone: '',
    email: '',
    country: 'India',
    address: '',
    requirements: '',
    leadSource: 'WEBSITE',
    assignedTo: '',
    expectedValue: '25000',
    currency: 'INR',
    conversionProbability: '30',
    nextFollowUpDate: '',
  });
  const [actForm, setActForm] = useState({ activityType: 'CALL', summary: '', outcome: '', followUpDate: '' });
  const [attForm, setAttForm] = useState({ fileName: '', notes: '' });
  const [qtForm, setQtForm] = useState({ productId: '', quantity: '1000', unitPrice: '250', validUntil: '2026-12-31' });
  const [lostReason, setLostReason] = useState('');

  const loadDashboardAndMeta = async () => {
    try {
      const [d, t, p] = await Promise.all([
        apiFetch('/leads/dashboard'),
        apiFetch<any[]>('/leads/sales-team'),
        apiFetch<any[]>('/engineering/products'),
      ]);
      setDash(d);
      setTeam(t);
      setProducts(p);
    } catch (e: any) {
      setMsg({ type: 'error', text: e.message });
    }
  };

  const loadLeads = async () => {
    try {
      const params = new URLSearchParams({
        page: viewMode === 'board' ? '1' : String(page),
        limit: viewMode === 'board' ? '100' : '10',
      });
      if (q) params.set('q', q);
      if (statusFilter) params.set('status', statusFilter);
      if (sourceFilter) params.set('source', sourceFilter);
      if (fromDate) params.set('fromDate', fromDate);
      if (toDate) params.set('toDate', toDate);
      const res = await apiFetch<{ data: any[]; total: number }>(`/leads?${params.toString()}`);
      setLeads(res.data);
      setTotal(res.total);
    } catch (e: any) {
      setMsg({ type: 'error', text: e.message });
    }
  };

  useEffect(() => {
    loadDashboardAndMeta();
  }, []);

  useEffect(() => {
    loadLeads();
  }, [viewMode, page, q, statusFilter, sourceFilter, fromDate, toDate]);

  const openDetail = async (id: number) => {
    try {
      const res = await apiFetch(`/leads/${id}`);
      setSelected(res);
      setLostReason((res as any).lead.lost_reason || '');
      setModal('detail');
    } catch (e: any) {
      setMsg({ type: 'error', text: e.message });
    }
  };

  const createLead = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/leads', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          assignedTo: form.assignedTo ? Number(form.assignedTo) : null,
          expectedValue: Number(form.expectedValue || 0),
          conversionProbability: Number(form.conversionProbability || 25),
          nextFollowUpDate: form.nextFollowUpDate || null,
        }),
      });
      setModal(null);
      setForm({
        companyName: '',
        contactPerson: '',
        phone: '',
        email: '',
        country: 'India',
        address: '',
        requirements: '',
        leadSource: 'WEBSITE',
        assignedTo: '',
        expectedValue: '25000',
        currency: 'INR',
        conversionProbability: '30',
        nextFollowUpDate: '',
      });
      setMsg({ type: 'success', text: 'Lead created and added to pipeline.' });
      loadLeads();
      loadDashboardAndMeta();
    } catch (e: any) {
      setMsg({ type: 'error', text: e.message });
    }
  };

  const moveLeadToStage = async (lead: any, newStatus: string, reason?: string) => {
    if (lead.status === newStatus) return;
    if (newStatus === 'LOST' && !reason) {
      setPendingLostLead(lead);
      setLostReason('');
      setModal('lost');
      return;
    }
    // Optimistic UI update
    setLeads((prev) => prev.map((l) => (l.id === lead.id ? { ...l, status: newStatus } : l)));
    try {
      await apiFetch(`/leads/${lead.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus, lostReason: reason }),
      });
      setMsg({ type: 'success', text: `${lead.company_name} moved to ${newStatus.replace(/_/g, ' ')}.` });
      loadLeads();
      loadDashboardAndMeta();
    } catch (e: any) {
      setMsg({ type: 'error', text: e.message });
      loadLeads();
    }
  };

  const confirmLostStage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingLostLead) return;
    setModal(null);
    await moveLeadToStage(pendingLostLead, 'LOST', lostReason);
    setPendingLostLead(null);
  };

  const updateLeadStatus = async (status: string) => {
    if (!selected) return;
    try {
      await apiFetch(`/leads/${selected.lead.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status, lostReason: status === 'LOST' ? lostReason : undefined }),
      });
      setMsg({ type: 'success', text: `Lead status updated to ${status}.` });
      await openDetail(selected.lead.id);
      loadLeads();
      loadDashboardAndMeta();
    } catch (e: any) {
      setMsg({ type: 'error', text: e.message });
    }
  };

  const logActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    try {
      await apiFetch(`/leads/${selected.lead.id}/activities`, {
        method: 'POST',
        body: JSON.stringify(actForm),
      });
      setActForm({ activityType: 'CALL', summary: '', outcome: '', followUpDate: '' });
      await openDetail(selected.lead.id);
      loadDashboardAndMeta();
    } catch (e: any) {
      setMsg({ type: 'error', text: e.message });
    }
  };

  const addAttachment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    try {
      await apiFetch(`/leads/${selected.lead.id}/attachments`, {
        method: 'POST',
        body: JSON.stringify(attForm),
      });
      setAttForm({ fileName: '', notes: '' });
      await openDetail(selected.lead.id);
    } catch (e: any) {
      setMsg({ type: 'error', text: e.message });
    }
  };

  const convertLead = async () => {
    if (!selected) return;
    try {
      await apiFetch(`/leads/${selected.lead.id}/convert`, { method: 'POST', body: JSON.stringify({}) });
      setMsg({ type: 'success', text: 'Lead converted into Customer & Sales Opportunity.' });
      await openDetail(selected.lead.id);
      loadLeads();
      loadDashboardAndMeta();
    } catch (e: any) {
      setMsg({ type: 'error', text: e.message });
    }
  };

  const generateQuoteFromLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    try {
      await apiFetch(`/leads/${selected.lead.id}/quotation`, {
        method: 'POST',
        body: JSON.stringify({
          productId: Number(qtForm.productId),
          quantity: Number(qtForm.quantity),
          unitPrice: Number(qtForm.unitPrice),
          validUntil: qtForm.validUntil,
        }),
      });
      setModal('detail');
      setMsg({ type: 'success', text: 'Quotation generated directly from Lead.' });
      await openDetail(selected.lead.id);
      loadLeads();
      loadDashboardAndMeta();
    } catch (e: any) {
      setMsg({ type: 'error', text: e.message });
    }
  };

  const scrollBoard = (dir: 'left' | 'right') => {
    if (!boardRef.current) return;
    boardRef.current.scrollBy({ left: dir === 'left' ? -340 : 340, behavior: 'smooth' });
  };

  const kpis = dash?.kpis;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Lead Capture & Sales Pipeline"
        subtitle="Drag cards between stages to update deal progress instantly • New → Contacted → Qualified → Quotation → Converted"
        actionLabel="Add New Lead"
        onAction={() => setModal('create')}
        onExport={() => exportToCsv('brasstech-leads.csv', leads)}
        extra={
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-lg border border-slate-300 bg-white p-0.5">
              <button
                type="button"
                onClick={() => setViewMode('board')}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-semibold ${
                  viewMode === 'board' ? 'bg-[#0099d8] text-white' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" /> Board
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-semibold ${
                  viewMode === 'table' ? 'bg-[#0099d8] text-white' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <List className="h-3.5 w-3.5" /> Table
              </button>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <Printer className="h-4 w-4" /> Print / PDF
            </button>
          </div>
        }
      />

      {msg && <AlertBanner type={msg.type} message={msg.text} />}

      {/* KPI Cards */}
      {kpis && (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard label="Total Leads" value={kpis.total_leads} hint={`${kpis.new_leads} New • ${kpis.active_leads} Active`} icon={Users} accent="cyan" />
          <StatCard label="Qualified Leads" value={kpis.qualified_leads} hint="Ready for quotation" icon={UserCheck} accent="amber" />
          <StatCard label="Converted Leads" value={kpis.converted_leads} hint={`${kpis.lost_leads} Lost`} icon={CheckCircle2} accent="emerald" />
          <StatCard label="Conversion Rate" value={`${kpis.conversion_rate}%`} hint="Converted / Total Leads" icon={TrendingUp} accent="cyan" />
        </div>
      )}

      {/* Search & Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs no-print">
        <div className="flex flex-wrap flex-1 items-center gap-2.5">
          <div className="relative min-w-[220px] flex-1 max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={q}
              onChange={(e) => { setPage(1); setQ(e.target.value); }}
              placeholder="Search leads, company, contact..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-9 pr-3 text-sm"
            />
          </div>
          {viewMode === 'table' && (
            <select value={statusFilter} onChange={(e) => { setPage(1); setStatusFilter(e.target.value); }} className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm">
              <option value="">All Statuses</option>
              {STAGES.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
            </select>
          )}
          <select value={sourceFilter} onChange={(e) => { setPage(1); setSourceFilter(e.target.value); }} className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm">
            <option value="">All Sources</option>
            {SOURCES.map((s) => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
          </select>
          <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm" />
          <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm" />
        </div>

        {viewMode === 'board' && (
          <div className="flex items-center gap-1.5">
            <button type="button" onClick={() => scrollBoard('left')} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100">
              <ChevronLeft className="h-3.5 w-3.5" /> Left
            </button>
            <button type="button" onClick={() => scrollBoard('right')} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100">
              Right <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Interactive Kanban Swipe / Drag-and-Drop Board */}
      {viewMode === 'board' ? (
        <div
          ref={boardRef}
          onDragOver={handleBoardDragOver}
          onDragLeave={(e) => {
            if (!boardRef.current?.contains(e.relatedTarget as Node)) {
              stopAutoScroll();
            }
          }}
          onDrop={stopAutoScroll}
          className={`flex gap-4 overflow-x-auto pb-4 ${draggedLead ? '' : 'snap-x snap-mandatory'}`}
        >
          {STAGES.map((stage) => {
            const stageLeads = leads.filter((l) => l.status === stage.key);
            const stageTotal = stageLeads.reduce((sum, l) => sum + Number(l.expected_value || 0), 0);
            const isOver = dragOverStage === stage.key;

            return (
              <div
                key={stage.key}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverStage(stage.key);
                }}
                onDragLeave={() => setDragOverStage(null)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOverStage(null);
                  if (draggedLead) {
                    moveLeadToStage(draggedLead, stage.key);
                    setDraggedLead(null);
                  }
                }}
                className={`flex min-h-[340px] w-72 shrink-0 snap-start flex-col rounded-xl border border-t-4 bg-white p-3 shadow-xs transition-colors ${stage.accent} ${
                  isOver ? 'border-[#0099d8] bg-sky-50/50 ring-2 ring-[#0099d8]/30' : 'border-slate-200'
                }`}
              >
                <div className="mb-3 flex items-start justify-between">
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">{stage.label}</h3>
                    <p className="text-xs font-medium text-slate-500">{stageTotal.toLocaleString()}</p>
                  </div>
                  <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-slate-100 px-2 text-xs font-bold text-slate-700">
                    {stageLeads.length}
                  </span>
                </div>

                <div className="flex-1 space-y-2.5">
                  {stageLeads.length === 0 ? (
                    <div className="flex h-44 items-center justify-center rounded-lg border-2 border-dashed border-slate-200 bg-slate-50/60 text-xs text-slate-400">
                      Drop cards here
                    </div>
                  ) : (
                    stageLeads.map((l) => (
                      <div
                        key={l.id}
                        draggable
                        onDragStart={() => setDraggedLead(l)}
                        onDragEnd={() => {
                          stopAutoScroll();
                          setDraggedLead(null);
                          setDragOverStage(null);
                        }}
                        onClick={() => openDetail(l.id)}
                        className="group cursor-grab rounded-lg border border-slate-200 bg-white p-3 shadow-xs transition-all hover:border-[#0099d8] hover:shadow-sm active:cursor-grabbing"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-mono text-[11px] font-semibold text-[#0099d8]">{l.lead_number}</span>
                          <GripVertical className="h-3.5 w-3.5 text-slate-300 group-hover:text-slate-500" />
                        </div>
                        <p className="mt-1 text-sm font-bold text-slate-900 line-clamp-1">{l.company_name}</p>
                        <p className="text-xs text-slate-600">{l.contact_person} • {l.country}</p>
                        {l.requirements && (
                          <p className="mt-1.5 text-[11px] text-slate-500 line-clamp-2">{l.requirements}</p>
                        )}
                        <div className="mt-2.5 flex items-center justify-between border-t border-slate-100 pt-2 text-[11px]">
                          <span className="font-bold text-slate-800">
                            {Number(l.expected_value).toLocaleString()} {l.currency}
                          </span>
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 font-semibold text-slate-600">
                            {l.lead_source}
                          </span>
                        </div>
                        <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-400">
                          <span>{l.assigned_name || 'Unassigned'}</span>
                          <span>{l.conversion_probability}% prob</span>
                        </div>
                        {l.payment_summary && (
                          <div className="mt-2 flex items-center justify-between border-t border-slate-100 pt-1.5 text-[11px]">
                            <span className="text-slate-500">Payment:</span>
                            <StatusBadge status={l.payment_summary.payment_status} />
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Table View */
        <div className="rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50">
                <tr>
                  {['Lead #', 'Company', 'Contact', 'Source', 'Assigned To', 'Expected Value', 'Status', 'Payment', 'Action'].map((h) => (
                    <th key={h} className="whitespace-nowrap px-4 py-3 text-left text-xs font-semibold uppercase text-slate-600">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {leads.map((l) => (
                  <tr key={l.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono text-xs font-semibold">{l.lead_number}</td>
                    <td className="px-4 py-3 font-medium text-slate-900">{l.company_name}</td>
                    <td className="px-4 py-3 text-slate-600">{l.contact_person}</td>
                    <td className="px-4 py-3 text-xs">{l.lead_source}</td>
                    <td className="px-4 py-3 text-xs">{l.assigned_name || '—'}</td>
                    <td className="px-4 py-3">{Number(l.expected_value).toLocaleString()} {l.currency}</td>
                    <td className="px-4 py-3"><StatusBadge status={l.status} /></td>
                    <td className="px-4 py-3">
                      {l.payment_summary ? <StatusBadge status={l.payment_summary.payment_status} /> : <span className="text-xs text-slate-400">—</span>}
                    </td>
                    <td className="px-4 py-3">
                      <button type="button" onClick={() => openDetail(l.id)} className="rounded bg-[#0099d8] px-2.5 py-1 text-xs font-semibold text-white">
                        Manage
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-xs text-slate-600">
            <span>Showing {leads.length} of {total} leads</span>
            <div className="flex gap-2">
              <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="rounded border px-2.5 py-1 disabled:opacity-50">Prev</button>
              <span className="px-2 py-1">Page {page}</span>
              <button type="button" disabled={page * 10 >= total} onClick={() => setPage((p) => p + 1)} className="rounded border px-2.5 py-1 disabled:opacity-50">Next</button>
            </div>
          </div>
        </div>
      )}

      {/* Analytics & Follow-ups */}
      {dash && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-600">Lead Source Analysis</h3>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dash.bySource}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="source" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#0099d8" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-600">Employee-Wise Lead Performance</h3>
            <div className="space-y-2">
              {dash.byEmployee.map((e: any, idx: number) => (
                <div key={idx} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs">
                  <span className="font-semibold text-slate-800">{e.salesperson}</span>
                  <span className="text-slate-600">{e.total} leads • {e.converted} converted</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
            <h3 className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-600">
              <CalendarClock className="h-4 w-4 text-[#0099d8]" /> Upcoming Follow-Ups
            </h3>
            <div className="space-y-2">
              {dash.upcomingFollowUps.length === 0 ? (
                <p className="text-xs text-slate-500">No pending follow-ups.</p>
              ) : (
                dash.upcomingFollowUps.map((f: any) => (
                  <div key={f.id} onClick={() => openDetail(f.id)} className="cursor-pointer rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-xs hover:bg-sky-50">
                    <div className="flex justify-between font-semibold text-slate-900">
                      <span>{f.company_name}</span>
                      <span className="text-[#0099d8]">{new Date(f.next_follow_up_date).toLocaleDateString()}</span>
                    </div>
                    <p className="text-slate-500">{f.lead_number} • {f.assigned_name || 'Unassigned'}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Capture New Lead Modal */}
      <Modal open={modal === 'create'} title="Capture New Lead" onClose={() => setModal(null)}>
        <form onSubmit={createLead} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Contact Person</label>
              <input className="w-full rounded-lg border p-2 text-sm" placeholder="Contact name" value={form.contactPerson} onChange={(e) => setForm({ ...form, contactPerson: e.target.value })} required />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Company Name</label>
              <input className="w-full rounded-lg border p-2 text-sm" placeholder="Company legal name" value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} required />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Email</label>
              <input type="email" className="w-full rounded-lg border p-2 text-sm" placeholder="buyer@company.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Phone</label>
              <input className="w-full rounded-lg border p-2 text-sm" placeholder="+91 / +49 ..." value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Lead Source</label>
              <select className="w-full rounded-lg border p-2 text-sm" value={form.leadSource} onChange={(e) => setForm({ ...form, leadSource: e.target.value })}>
                {SOURCES.map((s) => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Expected Value</label>
              <input type="number" className="w-full rounded-lg border p-2 text-sm" value={form.expectedValue} onChange={(e) => setForm({ ...form, expectedValue: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Follow-up Date</label>
              <input type="date" className="w-full rounded-lg border p-2 text-sm" value={form.nextFollowUpDate} onChange={(e) => setForm({ ...form, nextFollowUpDate: e.target.value })} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Assign Lead To</label>
              <select className="w-full rounded-lg border p-2 text-sm" value={form.assignedTo} onChange={(e) => setForm({ ...form, assignedTo: e.target.value })}>
                <option value="">Select Salesperson</option>
                {team.map((u) => <option key={u.id} value={u.id}>{u.full_name}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Country</label>
              <input className="w-full rounded-lg border p-2 text-sm" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Notes &amp; Brass Component Requirements</label>
            <textarea className="w-full rounded-lg border p-2 text-sm" rows={2} placeholder="Alloy grade, tolerances, annual volume..." value={form.requirements} onChange={(e) => setForm({ ...form, requirements: e.target.value })} />
          </div>
          <button type="submit" className="w-full rounded-lg bg-[#0099d8] py-2 text-sm font-semibold text-white">Record Lead</button>
        </form>
      </Modal>

      {/* Lost Reason Modal (when dragging card to LOST) */}
      <Modal open={modal === 'lost'} title="Reason for Lost Lead" onClose={() => { setModal(null); setPendingLostLead(null); }}>
        <form onSubmit={confirmLostStage} className="space-y-3">
          <p className="text-xs text-slate-600">Please record why <strong>{pendingLostLead?.company_name}</strong> was marked as Lost:</p>
          <textarea className="w-full rounded-lg border p-2 text-sm" rows={3} placeholder="Price, lead time, project postponed..." value={lostReason} onChange={(e) => setLostReason(e.target.value)} required />
          <button type="submit" className="w-full rounded-lg bg-rose-600 py-2 text-sm font-semibold text-white">Confirm Lost Status</button>
        </form>
      </Modal>

      {/* Lead Detail & Workflow Modal */}
      <Modal open={modal === 'detail' && Boolean(selected)} title={selected ? `${selected.lead.lead_number} — ${selected.lead.company_name}` : ''} onClose={() => setModal(null)}>
        {selected && (
          <div className="space-y-4 text-sm">
            <div className="rounded-lg bg-slate-50 p-3 space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-900">{selected.lead.contact_person} ({selected.lead.country})</span>
                <StatusBadge status={selected.lead.status} />
              </div>
              <p className="text-xs text-slate-600">{selected.lead.phone} • {selected.lead.email}</p>
              <p className="text-xs text-slate-700 mt-1">{selected.lead.requirements}</p>
              {selected.lead.converted_customer_name && (
                <p className="text-xs font-semibold text-emerald-700 mt-1">Converted Customer: {selected.lead.converted_customer_name}</p>
              )}
              {selected.lead.quote_number && (
                <p className="text-xs font-semibold text-[#0099d8]">Generated Quotation: {selected.lead.quote_number}</p>
              )}
              {selected.lead.payment_summary && (
                <div className="mt-2 flex items-center justify-between rounded-md border border-slate-200 bg-white px-2.5 py-2 text-xs">
                  <div>
                    <span className="font-semibold text-slate-700">Customer Payment: </span>
                    {selected.lead.payment_summary.invoice_count > 0 ? (
                      <span className="text-slate-600">
                        Paid {Number(selected.lead.payment_summary.total_paid).toLocaleString()} / {Number(selected.lead.payment_summary.total_invoiced).toLocaleString()} {selected.lead.payment_summary.currency}
                      </span>
                    ) : (
                      <span className="text-slate-500">No invoices raised yet</span>
                    )}
                  </div>
                  <StatusBadge status={selected.lead.payment_summary.payment_status} />
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {!selected.lead.converted_customer_id && (
                <button type="button" onClick={convertLead} className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white">
                  <UserPlus className="h-3.5 w-3.5" /> Convert to Customer
                </button>
              )}
              <button type="button" onClick={() => setModal('quote')} className="inline-flex items-center gap-1 rounded-lg bg-[#0099d8] px-3 py-1.5 text-xs font-semibold text-white">
                <FileText className="h-3.5 w-3.5" /> Generate Quotation
              </button>
              <select
                value={selected.lead.status}
                onChange={(e) => updateLeadStatus(e.target.value)}
                className="rounded-lg border px-2.5 py-1.5 text-xs font-semibold"
              >
                {STAGES.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
              </select>
            </div>

            {selected.lead.status !== 'CONVERTED' && (
              <div className="flex gap-2">
                <input className="flex-1 rounded-lg border px-2.5 py-1.5 text-xs" placeholder="Reason if marking Lost..." value={lostReason} onChange={(e) => setLostReason(e.target.value)} />
                <button type="button" onClick={() => updateLeadStatus('LOST')} className="rounded-lg border border-rose-300 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700">
                  Mark Lost
                </button>
              </div>
            )}

            <form onSubmit={logActivity} className="space-y-2 border-t pt-3">
              <p className="flex items-center gap-1 text-xs font-bold uppercase text-slate-600"><PhoneCall className="h-3.5 w-3.5" /> Log Call / Meeting / Follow-up</p>
              <div className="grid grid-cols-2 gap-2">
                <select className="rounded border p-1.5 text-xs" value={actForm.activityType} onChange={(e) => setActForm({ ...actForm, activityType: e.target.value })}>
                  {['CALL', 'MEETING', 'EMAIL', 'WHATSAPP', 'FOLLOW_UP', 'NOTE'].map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
                <input type="date" className="rounded border p-1.5 text-xs" value={actForm.followUpDate} onChange={(e) => setActForm({ ...actForm, followUpDate: e.target.value })} />
              </div>
              <input className="w-full rounded border p-1.5 text-xs" placeholder="Call / Meeting Summary" value={actForm.summary} onChange={(e) => setActForm({ ...actForm, summary: e.target.value })} required />
              <button type="submit" className="rounded bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white">Save Activity</button>
            </form>

            <div className="max-h-36 overflow-y-auto space-y-1.5">
              {selected.activities.map((a: any) => (
                <div key={a.id} className="rounded border border-slate-100 bg-slate-50 px-2.5 py-1.5 text-xs">
                  <span className="font-semibold">{a.activity_type}</span>: {a.summary}
                  <span className="ml-2 text-slate-400">({new Date(a.created_at).toLocaleDateString()})</span>
                </div>
              ))}
            </div>

            <form onSubmit={addAttachment} className="flex gap-2 border-t pt-3">
              <input className="flex-1 rounded border p-1.5 text-xs" placeholder="Attachment filename (e.g. Drawing_Rev2.pdf)" value={attForm.fileName} onChange={(e) => setAttForm({ ...attForm, fileName: e.target.value })} required />
              <button type="submit" className="inline-flex items-center gap-1 rounded border px-2.5 py-1.5 text-xs font-semibold">
                <Paperclip className="h-3.5 w-3.5" /> Attach
              </button>
            </form>
            {selected.attachments.length > 0 && (
              <div className="space-y-1 text-xs text-slate-600">
                {selected.attachments.map((att: any) => (
                  <div key={att.id}>📎 {att.file_name}</div>
                ))}
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Generate Quotation from Lead Modal */}
      <Modal open={modal === 'quote' && Boolean(selected)} title="Generate Quotation from Lead" onClose={() => setModal('detail')}>
        <form onSubmit={generateQuoteFromLead} className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Product</label>
            <select className="w-full rounded-lg border p-2 text-sm" value={qtForm.productId} onChange={(e) => setQtForm({ ...qtForm, productId: e.target.value })} required>
              <option value="">Select Product</option>
              {products.map((p) => <option key={p.id} value={p.id}>{p.product_code} — {p.name}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Quantity</label>
              <input type="number" className="w-full rounded-lg border p-2 text-sm" placeholder="Qty" value={qtForm.quantity} onChange={(e) => setQtForm({ ...qtForm, quantity: e.target.value })} required />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Unit Price</label>
              <input type="number" className="w-full rounded-lg border p-2 text-sm" placeholder="Unit Price" value={qtForm.unitPrice} onChange={(e) => setQtForm({ ...qtForm, unitPrice: e.target.value })} required />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Valid Until</label>
              <input type="date" className="w-full rounded-lg border p-2 text-sm" value={qtForm.validUntil} onChange={(e) => setQtForm({ ...qtForm, validUntil: e.target.value })} />
            </div>
          </div>
          <button type="submit" className="w-full rounded-lg bg-[#0099d8] py-2 text-sm font-semibold text-white">Create Quotation</button>
        </form>
      </Modal>
    </div>
  );
}
