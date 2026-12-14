import React from 'react';
import { Download, Plus, Search, X } from 'lucide-react';

export function PageHeader({
  title,
  subtitle,
  actionLabel,
  onAction,
  onExport,
  extra,
}: {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
  onExport?: () => void;
  extra?: React.ReactNode;
}) {
  return (
    <div className="relative mb-6 overflow-hidden rounded-2xl bg-gradient-to-r from-[#0099d8] via-[#0369a1] to-[#0f172a] px-6 py-5 text-white shadow-lg shadow-slate-900/10">
      <div className="pointer-events-none absolute -right-6 -top-10 h-36 w-36 rounded-full bg-white/10" />
      <div className="pointer-events-none absolute right-20 -bottom-12 h-28 w-28 rounded-full bg-white/10" />

      <div className="relative z-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white sm:text-2xl">{title}</h1>
          {subtitle && <p className="mt-1 text-xs text-sky-100/90 sm:text-sm">{subtitle}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-2 no-print">
          {extra}
          {onExport && (
            <button
              type="button"
              onClick={onExport}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/15 px-3.5 py-2 text-sm font-medium text-white shadow-xs backdrop-blur-sm hover:bg-white/25"
            >
              <Download className="h-4 w-4 text-white" />
              Export CSV
            </button>
          )}
          {actionLabel && onAction && (
            <button
              type="button"
              onClick={onAction}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-sm font-semibold text-slate-900 shadow-md hover:bg-sky-50"
            >
              <Plus className="h-4 w-4 text-[#0099d8]" />
              {actionLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  accent = 'cyan',
  onClick,
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: React.ComponentType<{ className?: string }>;
  accent?: 'cyan' | 'emerald' | 'amber' | 'rose' | 'slate' | 'indigo' | 'violet' | 'teal' | 'blue';
  onClick?: () => void;
}) {
  const styles = {
    cyan: {
      card: 'border-sky-200/90 bg-gradient-to-br from-sky-50 via-white to-sky-100/80 shadow-md shadow-sky-500/10',
      icon: 'border-sky-200 bg-sky-100 text-[#0099d8] shadow-xs shadow-sky-500/15',
      glow: 'bg-sky-400/15',
    },
    emerald: {
      card: 'border-emerald-200/90 bg-gradient-to-br from-emerald-50 via-white to-emerald-100/80 shadow-md shadow-emerald-500/10',
      icon: 'border-emerald-200 bg-emerald-100 text-emerald-600 shadow-xs shadow-emerald-500/15',
      glow: 'bg-emerald-400/15',
    },
    amber: {
      card: 'border-amber-200/90 bg-gradient-to-br from-amber-50 via-white to-amber-100/80 shadow-md shadow-amber-500/10',
      icon: 'border-amber-200 bg-amber-100 text-amber-600 shadow-xs shadow-amber-500/15',
      glow: 'bg-amber-400/15',
    },
    rose: {
      card: 'border-rose-200/90 bg-gradient-to-br from-rose-50 via-white to-rose-100/80 shadow-md shadow-rose-500/10',
      icon: 'border-rose-200 bg-rose-100 text-rose-600 shadow-xs shadow-rose-500/15',
      glow: 'bg-rose-400/15',
    },
    indigo: {
      card: 'border-indigo-200/90 bg-gradient-to-br from-indigo-50 via-white to-indigo-100/80 shadow-md shadow-indigo-500/10',
      icon: 'border-indigo-200 bg-indigo-100 text-indigo-600 shadow-xs shadow-indigo-500/15',
      glow: 'bg-indigo-400/15',
    },
    violet: {
      card: 'border-violet-200/90 bg-gradient-to-br from-violet-50 via-white to-violet-100/80 shadow-md shadow-violet-500/10',
      icon: 'border-violet-200 bg-violet-100 text-violet-600 shadow-xs shadow-violet-500/15',
      glow: 'bg-violet-400/15',
    },
    teal: {
      card: 'border-teal-200/90 bg-gradient-to-br from-teal-50 via-white to-teal-100/80 shadow-md shadow-teal-500/10',
      icon: 'border-teal-200 bg-teal-100 text-teal-600 shadow-xs shadow-teal-500/15',
      glow: 'bg-teal-400/15',
    },
    blue: {
      card: 'border-blue-200/90 bg-gradient-to-br from-blue-50 via-white to-blue-100/80 shadow-md shadow-blue-500/10',
      icon: 'border-blue-200 bg-blue-100 text-blue-600 shadow-xs shadow-blue-500/15',
      glow: 'bg-blue-400/15',
    },
    slate: {
      card: 'border-slate-200/90 bg-gradient-to-br from-slate-50 via-white to-slate-100/80 shadow-md shadow-slate-500/10',
      icon: 'border-slate-200 bg-slate-100 text-slate-700 shadow-xs shadow-slate-500/10',
      glow: 'bg-slate-400/10',
    },
  }[accent];

  return (
    <div
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => { if (e.key === 'Enter' || e.key === ' ') onClick(); } : undefined}
      className={`group relative overflow-hidden rounded-2xl border p-4 ring-1 ring-white/70 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg ${onClick ? 'cursor-pointer' : ''} ${styles.card}`}
    >
      <div className={`pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full blur-xl ${styles.glow}`} />
      <div className="relative z-10 flex items-center gap-3.5">
        <div className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition-transform duration-700 ease-in-out group-hover:rotate-[360deg] group-hover:scale-105 ${styles.icon}`}>
          <span className="pointer-events-none absolute inset-0 rounded-full border border-dashed border-current opacity-0 transition-opacity duration-300 group-hover:opacity-45" />
          <Icon className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-2xl font-bold tracking-tight text-slate-900">{value}</p>
          <p className="truncate text-xs font-semibold text-slate-600">{label}</p>
          {hint && <p className="mt-0.5 truncate text-[11px] text-slate-500">{hint}</p>}
        </div>
      </div>
    </div>
  );
}

const BADGE_STYLES: Record<string, string> = {
  APPROVED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  PASSED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  COMPLETED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  PAID: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  ACTIVE: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  RUNNING: 'bg-sky-50 text-sky-700 border-sky-200',
  CALIBRATED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  DISPATCHED: 'bg-sky-50 text-sky-700 border-sky-200',
  CONFIRMED: 'bg-sky-50 text-sky-700 border-sky-200',
  IN_PROGRESS: 'bg-sky-50 text-sky-700 border-sky-200',
  IN_PRODUCTION: 'bg-sky-50 text-sky-700 border-sky-200',
  PENDING_APPROVAL: 'bg-amber-50 text-amber-700 border-amber-200',
  PENDING_QC: 'bg-amber-50 text-amber-700 border-amber-200',
  PARTIAL: 'bg-amber-50 text-amber-700 border-amber-200',
  IDLE: 'bg-slate-100 text-slate-700 border-slate-200',
  PLANNED: 'bg-slate-100 text-slate-700 border-slate-200',
  HOLD: 'bg-rose-50 text-rose-700 border-rose-200',
  REJECTED: 'bg-rose-50 text-rose-700 border-rose-200',
  BREAKDOWN: 'bg-rose-50 text-rose-700 border-rose-200',
  UNPAID: 'bg-rose-50 text-rose-700 border-rose-200',
  OPEN: 'bg-amber-50 text-amber-700 border-amber-200',
};

export function StatusBadge({ status }: { status: string }) {
  const cls = BADGE_STYLES[status] || 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${cls}`}>
      {status.replace(/_/g, ' ')}
    </span>
  );
}

export interface Column<T> {
  key: string;
  header: string;
  render?: (row: T) => React.ReactNode;
}

export function DataTable<T extends { id?: string | number }>({
  columns,
  data,
  searchPlaceholder = 'Search records...',
  emptyText = 'No records found.',
}: {
  columns: Column<T>[];
  data: T[];
  searchPlaceholder?: string;
  emptyText?: string;
}) {
  const [q, setQ] = React.useState('');

  const filtered = React.useMemo(() => {
    if (!q.trim()) return data;
    const lower = q.toLowerCase();
    return data.filter((row) =>
      Object.values(row as Record<string, unknown>).some((val) =>
        String(val ?? '').toLowerCase().includes(lower),
      ),
    );
  }, [data, q]);

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 no-print">
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-9 pr-3 text-sm text-slate-900 focus:border-[#0099d8] focus:bg-white focus:outline-none"
          />
        </div>
        <span className="ml-3 text-xs font-medium text-slate-500">
          {filtered.length} record{filtered.length === 1 ? '' : 's'}
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50">
            <tr>
              {columns.map((c) => (
                <th
                  key={c.key}
                  className="whitespace-nowrap px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-600"
                >
                  {c.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-8 text-center text-sm text-slate-500">
                  {emptyText}
                </td>
              </tr>
            ) : (
              filtered.map((row, idx) => (
                <tr key={row.id ?? idx} className="hover:bg-slate-50/80">
                  {columns.map((c) => (
                    <td key={c.key} className="whitespace-nowrap px-4 py-3 text-slate-700">
                      {c.render
                        ? c.render(row)
                        : String((row as Record<string, unknown>)[c.key] ?? '—')}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function Modal({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200/80 bg-white shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white/95 px-6 py-4 backdrop-blur-xs">
          <h3 className="text-base font-bold tracking-tight text-slate-900">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

export function AlertBanner({
  type,
  message,
}: {
  type: 'error' | 'success' | 'info';
  message: string;
}) {
  if (!message) return null;
  const cls =
    type === 'error'
      ? 'border-rose-200 bg-rose-50 text-rose-800'
      : type === 'success'
        ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
        : 'border-sky-200 bg-sky-50 text-sky-800';
  return (
    <div className={`mb-4 rounded-lg border px-4 py-3 text-sm font-medium ${cls}`}>
      {message}
    </div>
  );
}
