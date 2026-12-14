import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Boxes,
  Building2,
  ClipboardCheck,
  Factory,
  IndianRupee,
  ShoppingCart,
  Users,
  Wrench,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { apiFetch } from '../lib/api';
import { AlertBanner, PageHeader, StatCard, StatusBadge } from '../components/Ui';

interface DashboardData {
  kpis: {
    totalEmployees: number;
    totalCustomers: number;
    totalSuppliers: number;
    activeOrders: number;
    pendingOrders: number;
    completedOrders: number;
    rawMaterialStock: number;
    wipStock: number;
    finishedGoodsStock: number;
    machineUtilization: number;
    rejectionRate: number;
    monthlySales: number;
    monthlyPurchases: number;
    outstandingPayments: number;
  };
  charts: {
    salesVsPurchases?: Array<{ month: string; sales: number; purchases: number }>;
    productSales: Array<{ category: string; revenue: string }>;
    customerSales: Array<{ customer: string; revenue: string }>;
    machineUtilization: Array<{ category: string; count: number; utilization: string }>;
  };
  upcomingDeliveries: Array<{
    id: number;
    so_number: string;
    customer_name: string;
    delivery_date: string;
    status: string;
    payment_status?: string;
    total_amount: string;
    currency: string;
  }>;
  lowStockAlerts: Array<{
    id: number;
    item_code: string;
    name: string;
    current_stock: string;
    reorder_level: string;
    uom: string;
  }>;
  notifications: Array<{ id: number; title: string; message: string; severity: string }>;
  recentAudit: Array<{
    id: number;
    username: string;
    module_key: string;
    action: string;
    entity_type: string;
    created_at: string;
  }>;
}

export function DashboardPage() {
  const navigate = useNavigate();
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch<DashboardData>('/dashboard/overview')
      .then(setData)
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <AlertBanner type="error" message={error} />;
  if (!data) {
    return <div className="p-8 text-sm text-slate-500">Loading operational metrics...</div>;
  }

  const { kpis } = data;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Executive Management Dashboard"
        subtitle="Live operational KPIs — Brasstech Engineering Pvt. Ltd."
      />

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Active / Pending Orders"
          value={`${kpis.activeOrders} / ${kpis.pendingOrders}`}
          hint={`${kpis.completedOrders} completed orders`}
          icon={Factory}
          accent="cyan"
          onClick={() => navigate('/production')}
        />
        <StatCard
          label="Machine Utilization"
          value={`${kpis.machineUtilization}%`}
          hint="Across CNC, VMC, Forging & Extrusion"
          icon={Wrench}
          accent="emerald"
          onClick={() => navigate('/machines')}
        />
        <StatCard
          label="Quality Rejection Rate"
          value={`${kpis.rejectionRate}%`}
          hint="IATF 16949 process control"
          icon={ClipboardCheck}
          accent={kpis.rejectionRate > 3 ? 'rose' : 'indigo'}
          onClick={() => navigate('/quality')}
        />
        <StatCard
          label="Raw Material Stock"
          value={`${kpis.rawMaterialStock.toLocaleString()} kg`}
          hint={`FG: ${kpis.finishedGoodsStock.toLocaleString()} pcs`}
          icon={Boxes}
          accent="amber"
          onClick={() => navigate('/inventory')}
        />
      </div>

      {/* Secondary KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Invoiced Sales"
          value={kpis.monthlySales.toLocaleString()}
          hint={`Outstanding: ${kpis.outstandingPayments.toLocaleString()}`}
          icon={IndianRupee}
          accent="violet"
          onClick={() => navigate('/finance')}
        />
        <StatCard
          label="Purchase Orders"
          value={kpis.monthlyPurchases.toLocaleString()}
          hint={`${kpis.totalSuppliers} approved suppliers`}
          icon={ShoppingCart}
          accent="rose"
          onClick={() => navigate('/purchase')}
        />
        <StatCard
          label="Customers"
          value={kpis.totalCustomers}
          hint="Domestic & Export OEMs"
          icon={Building2}
          accent="teal"
          onClick={() => navigate('/crm')}
        />
        <StatCard
          label="Active Workforce (Demo)"
          value={kpis.totalEmployees}
          hint="Verified roster pending HR import"
          icon={Users}
          accent="blue"
          onClick={() => navigate('/hr')}
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-slate-900">Sales vs Purchases</h3>
            <p className="text-xs text-slate-500">Last 6 months</p>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.charts.salesVsPurchases || []} barGap={8}>
                <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: '#64748b' }}
                  tickFormatter={(v) => (v === 0 ? '0' : `${Math.round(v / 100000)}L`)}
                />
                <Tooltip formatter={(val: unknown) => Number(val).toLocaleString()} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
                <Bar dataKey="sales" name="Sales" fill="#0099d8" radius={[6, 6, 0, 0]} barSize={24} />
                <Bar dataKey="purchases" name="Purchases" fill="#cbd5e1" radius={[6, 6, 0, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-slate-900">Machine Utilization by Work Center</h3>
            <p className="text-xs text-slate-500">Active plant capacity (%)</p>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data.charts.machineUtilization.map((d) => ({
                  name: d.category.replace(/_/g, ' '),
                  utilization: Number(d.utilization),
                }))}
              >
                <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip formatter={(val: unknown) => `${val}%`} />
                <Bar dataKey="utilization" name="Utilization %" radius={[6, 6, 0, 0]} barSize={32}>
                  {data.charts.machineUtilization.map((_, idx) => {
                    const palette = ['#0099d8', '#10b981', '#6366f1', '#f59e0b', '#8b5cf6', '#14b8a6'];
                    return <Cell key={idx} fill={palette[idx % palette.length]} />;
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Operational Feeds */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-slate-700">
            Upcoming Deliveries
          </h3>
          <div className="space-y-3">
            {data.upcomingDeliveries.map((d) => (
              <div
                key={d.id}
                className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-3 py-2.5"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">{d.so_number}</p>
                  <p className="text-xs text-slate-500">{d.customer_name}</p>
                </div>
                <div className="text-right space-y-1">
                  <div className="flex items-center justify-end gap-1.5">
                    <StatusBadge status={d.status} />
                    <StatusBadge status={d.payment_status || 'UNPAID'} />
                  </div>
                  <p className="text-xs text-slate-500">
                    {new Date(d.delivery_date).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-700">
            <AlertTriangle className="h-4 w-4 text-amber-500" />
            Alerts &amp; Notifications
          </h3>
          <div className="space-y-2.5">
            {data.notifications.map((n) => (
              <div key={n.id} className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                <p className="text-xs font-bold text-slate-900">{n.title}</p>
                <p className="mt-0.5 text-xs text-slate-600">{n.message}</p>
              </div>
            ))}
            {data.lowStockAlerts.map((l) => (
              <div key={l.id} className="rounded-lg border border-amber-200 bg-amber-50 p-3">
                <p className="text-xs font-bold text-amber-900">
                  Low Stock: {l.item_code} ({l.name})
                </p>
                <p className="text-xs text-amber-700">
                  Current: {l.current_stock} {l.uom} (Reorder: {l.reorder_level})
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-slate-700">
            Immutable Audit Trail
          </h3>
          <div className="space-y-2">
            {data.recentAudit.map((a) => (
              <div
                key={a.id}
                className="flex items-center justify-between border-b border-slate-100 pb-2 text-xs"
              >
                <div>
                  <span className="font-semibold text-slate-900">{a.username}</span>{' '}
                  <span className="text-slate-600">{a.action}</span>
                </div>
                <span className="text-slate-400">{a.module_key}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
