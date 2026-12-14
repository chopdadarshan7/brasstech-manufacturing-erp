import React, { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { apiFetch, exportToCsv } from '../lib/api';
import { AlertBanner, DataTable, Modal, PageHeader, StatusBadge } from '../components/Ui';

export function CrmPage() {
  const [tab, setTab] = useState<'orders' | 'quotes' | 'rfqs' | 'customers'>('orders');
  const [customers, setCustomers] = useState<any[]>([]);
  const [rfqs, setRfqs] = useState<any[]>([]);
  const [quotes, setQuotes] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [modal, setModal] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ type: 'error' | 'success'; text: string } | null>(null);

  // Form states
  const [custForm, setCustForm] = useState({ customerCode: '', legalName: '', category: 'Automotive & Gas OEM', country: 'India', currency: 'INR', paymentTerms: 'Net 30 Days' });
  const [rfqForm, setRfqForm] = useState({ customerId: '', productId: '', quantity: '1000', targetPrice: '250', deliveryDueDate: '2026-12-30' });
  const [soForm, setSoForm] = useState({ customerId: '', productId: '', quantity: '500', unitPrice: '295', deliveryDate: '2026-12-30', currency: 'INR' });

  const loadAll = async () => {
    try {
      const [c, r, q, o, p] = await Promise.all([
        apiFetch<any[]>('/crm/customers'),
        apiFetch<any[]>('/crm/rfqs'),
        apiFetch<any[]>('/crm/quotations'),
        apiFetch<any[]>('/crm/sales-orders'),
        apiFetch<any[]>('/engineering/products'),
      ]);
      setCustomers(c);
      setRfqs(r);
      setQuotes(q);
      setOrders(o);
      setProducts(p);
    } catch (e: any) {
      setMsg({ type: 'error', text: e.message });
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const createCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/crm/customers', { method: 'POST', body: JSON.stringify(custForm) });
      setModal(null);
      setMsg({ type: 'success', text: 'Customer registered.' });
      loadAll();
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  const createRfq = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/crm/rfqs', {
        method: 'POST',
        body: JSON.stringify({
          customerId: Number(rfqForm.customerId),
          productId: rfqForm.productId ? Number(rfqForm.productId) : null,
          quantity: Number(rfqForm.quantity),
          targetPrice: Number(rfqForm.targetPrice),
          deliveryDueDate: rfqForm.deliveryDueDate,
        }),
      });
      setModal(null);
      setMsg({ type: 'success', text: 'RFQ created.' });
      loadAll();
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  const createSo = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/crm/sales-orders', {
        method: 'POST',
        body: JSON.stringify({
          customerId: Number(soForm.customerId),
          deliveryDate: soForm.deliveryDate,
          currency: soForm.currency,
          items: [{ productId: Number(soForm.productId), quantity: Number(soForm.quantity), unitPrice: Number(soForm.unitPrice) }],
        }),
      });
      setModal(null);
      setMsg({ type: 'success', text: 'Sales Order confirmed.' });
      loadAll();
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  const approveQuote = async (id: number) => {
    try {
      await apiFetch(`/crm/quotations/${id}/approve`, { method: 'POST' });
      setMsg({ type: 'success', text: 'Quotation approved.' });
      loadAll();
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  return (
    <div>
      <PageHeader
        title="CRM & Export Sales"
        subtitle="Customer Inquiry → RFQ → Quotation Approval → Sales Order → Production"
        actionLabel={tab === 'customers' ? 'New Customer' : tab === 'rfqs' ? 'New RFQ' : 'New Sales Order'}
        onAction={() => setModal(tab === 'customers' ? 'customer' : tab === 'rfqs' ? 'rfq' : 'so')}
        onExport={() => exportToCsv(`brasstech-${tab}.csv`, tab === 'orders' ? orders : tab === 'quotes' ? quotes : tab === 'rfqs' ? rfqs : customers)}
      />

      {msg && <AlertBanner type={msg.type} message={msg.text} />}

      <div className="mb-4 flex gap-2 border-b border-slate-200 pb-2">
        {(['orders', 'quotes', 'rfqs', 'customers'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`rounded-lg px-3.5 py-1.5 text-sm font-semibold capitalize ${
              tab === t ? 'bg-[#0099d8] text-white' : 'text-slate-600 hover:bg-slate-200/70'
            }`}
          >
            {t === 'orders' ? 'Sales Orders' : t === 'quotes' ? 'Quotations' : t.toUpperCase()}
          </button>
        ))}
      </div>

      {tab === 'orders' && (
        <DataTable
          data={orders}
          columns={[
            { key: 'so_number', header: 'SO Number' },
            { key: 'customer_name', header: 'Customer' },
            { key: 'country', header: 'Country' },
            { key: 'currency', header: 'Currency' },
            { key: 'total_amount', header: 'Total Amount' },
            { key: 'delivery_date', header: 'Delivery Date', render: (r) => new Date(r.delivery_date).toLocaleDateString() },
            { key: 'status', header: 'Order Status', render: (r) => <StatusBadge status={r.status} /> },
            { key: 'payment_status', header: 'Payment', render: (r) => <StatusBadge status={r.payment_status || 'UNPAID'} /> },
          ]}
        />
      )}

      {tab === 'quotes' && (
        <DataTable
          data={quotes}
          columns={[
            { key: 'quote_number', header: 'Quote #' },
            { key: 'customer_name', header: 'Customer' },
            { key: 'currency', header: 'Currency' },
            { key: 'total_amount', header: 'Amount' },
            { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
            {
              key: 'actions',
              header: 'Action',
              render: (r) =>
                r.status !== 'APPROVED' ? (
                  <button
                    type="button"
                    onClick={() => approveQuote(r.id)}
                    className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                  </button>
                ) : (
                  <span className="text-xs text-slate-400">Approved</span>
                ),
            },
          ]}
        />
      )}

      {tab === 'rfqs' && (
        <DataTable
          data={rfqs}
          columns={[
            { key: 'rfq_number', header: 'RFQ #' },
            { key: 'customer_name', header: 'Customer' },
            { key: 'product_code', header: 'Product' },
            { key: 'quantity', header: 'Qty' },
            { key: 'target_price', header: 'Target Price' },
            { key: 'engineering_feasibility', header: 'Eng. Feasibility', render: (r) => <StatusBadge status={r.engineering_feasibility} /> },
            { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          ]}
        />
      )}

      {tab === 'customers' && (
        <DataTable
          data={customers}
          columns={[
            { key: 'customer_code', header: 'Code' },
            { key: 'legal_name', header: 'Legal Name' },
            { key: 'category', header: 'Category' },
            { key: 'country', header: 'Country' },
            { key: 'currency', header: 'Currency' },
            { key: 'payment_terms', header: 'Payment Terms' },
            { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          ]}
        />
      )}

      <Modal open={modal === 'customer'} title="Register New Customer" onClose={() => setModal(null)}>
        <form onSubmit={createCustomer} className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Customer Code</label>
            <input className="w-full rounded-lg border p-2 text-sm" placeholder="e.g. DEMO-CUST-03" value={custForm.customerCode} onChange={(e) => setCustForm({ ...custForm, customerCode: e.target.value })} required />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Legal Name</label>
            <input className="w-full rounded-lg border p-2 text-sm" placeholder="Company legal name" value={custForm.legalName} onChange={(e) => setCustForm({ ...custForm, legalName: e.target.value })} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Country</label>
              <input className="w-full rounded-lg border p-2 text-sm" placeholder="Country" value={custForm.country} onChange={(e) => setCustForm({ ...custForm, country: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Currency</label>
              <input className="w-full rounded-lg border p-2 text-sm" placeholder="INR / EUR / USD" value={custForm.currency} onChange={(e) => setCustForm({ ...custForm, currency: e.target.value })} />
            </div>
          </div>
          <button type="submit" className="w-full rounded-lg bg-[#0099d8] py-2 text-sm font-semibold text-white">Save Customer</button>
        </form>
      </Modal>

      <Modal open={modal === 'rfq'} title="Create Customer RFQ" onClose={() => setModal(null)}>
        <form onSubmit={createRfq} className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Customer</label>
            <select className="w-full rounded-lg border p-2 text-sm" value={rfqForm.customerId} onChange={(e) => setRfqForm({ ...rfqForm, customerId: e.target.value })} required>
              <option value="">Select Customer</option>
              {customers.map((c) => <option key={c.id} value={c.id}>{c.legal_name}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Product (Optional)</label>
            <select className="w-full rounded-lg border p-2 text-sm" value={rfqForm.productId} onChange={(e) => setRfqForm({ ...rfqForm, productId: e.target.value })}>
              <option value="">Select Product (Optional)</option>
              {products.map((p) => <option key={p.id} value={p.id}>{p.product_code} — {p.name}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Quantity</label>
              <input type="number" className="w-full rounded-lg border p-2 text-sm" placeholder="Quantity" value={rfqForm.quantity} onChange={(e) => setRfqForm({ ...rfqForm, quantity: e.target.value })} required />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Target Price</label>
              <input type="number" className="w-full rounded-lg border p-2 text-sm" placeholder="Target Price" value={rfqForm.targetPrice} onChange={(e) => setRfqForm({ ...rfqForm, targetPrice: e.target.value })} />
            </div>
          </div>
          <button type="submit" className="w-full rounded-lg bg-[#0099d8] py-2 text-sm font-semibold text-white">Create RFQ</button>
        </form>
      </Modal>

      <Modal open={modal === 'so'} title="Create Sales Order" onClose={() => setModal(null)}>
        <form onSubmit={createSo} className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Customer</label>
            <select className="w-full rounded-lg border p-2 text-sm" value={soForm.customerId} onChange={(e) => setSoForm({ ...soForm, customerId: e.target.value })} required>
              <option value="">Select Customer</option>
              {customers.map((c) => <option key={c.id} value={c.id}>{c.legal_name}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Product</label>
            <select className="w-full rounded-lg border p-2 text-sm" value={soForm.productId} onChange={(e) => setSoForm({ ...soForm, productId: e.target.value })} required>
              <option value="">Select Product</option>
              {products.map((p) => <option key={p.id} value={p.id}>{p.product_code} — {p.name}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Quantity</label>
              <input type="number" className="w-full rounded-lg border p-2 text-sm" placeholder="Qty" value={soForm.quantity} onChange={(e) => setSoForm({ ...soForm, quantity: e.target.value })} required />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Unit Price</label>
              <input type="number" className="w-full rounded-lg border p-2 text-sm" placeholder="Unit Price" value={soForm.unitPrice} onChange={(e) => setSoForm({ ...soForm, unitPrice: e.target.value })} required />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Delivery Date</label>
              <input type="date" className="w-full rounded-lg border p-2 text-sm" value={soForm.deliveryDate} onChange={(e) => setSoForm({ ...soForm, deliveryDate: e.target.value })} required />
            </div>
          </div>
          <button type="submit" className="w-full rounded-lg bg-[#0099d8] py-2 text-sm font-semibold text-white">Confirm Sales Order</button>
        </form>
      </Modal>
    </div>
  );
}
