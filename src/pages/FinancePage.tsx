import React, { useEffect, useState } from 'react';
import { apiFetch, exportToCsv } from '../lib/api';
import { AlertBanner, DataTable, Modal, PageHeader, StatusBadge } from '../components/Ui';

export function FinancePage() {
  const [invoices, setInvoices] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState<{ type: 'error' | 'success'; text: string } | null>(null);
  const [payForm, setPayForm] = useState({ invoiceId: '', amount: '', paymentMode: 'NEFT/RTGS', referenceNo: '' });

  const load = async () => {
    try {
      const [i, p] = await Promise.all([
        apiFetch<any[]>('/finance/invoices'),
        apiFetch<any[]>('/finance/payments'),
      ]);
      setInvoices(i);
      setPayments(p);
    } catch (e: any) {
      setMsg({ type: 'error', text: e.message });
    }
  };

  useEffect(() => {
    load();
  }, []);

  const recordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/finance/payments', {
        method: 'POST',
        body: JSON.stringify({
          invoiceId: Number(payForm.invoiceId),
          amount: Number(payForm.amount),
          paymentMode: payForm.paymentMode,
          referenceNo: payForm.referenceNo,
        }),
      });
      setOpen(false);
      setMsg({ type: 'success', text: 'Payment recorded and invoice balance updated.' });
      load();
    } catch (e: any) {
      setMsg({ type: 'error', text: e.message });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Finance, GST & Accounts"
        subtitle="Customer & Supplier Invoices, Receivables/Payables & Accounting Integration-Ready Ledger"
        actionLabel="Record Payment"
        onAction={() => setOpen(true)}
        onExport={() => exportToCsv('brasstech-invoices.csv', invoices)}
      />

      {msg && <AlertBanner type={msg.type} message={msg.text} />}

      <DataTable
        data={invoices}
        columns={[
          { key: 'invoice_number', header: 'Invoice #' },
          { key: 'invoice_type', header: 'Type' },
          { key: 'customer_name', header: 'Party', render: (r) => r.customer_name || r.supplier_name || '—' },
          { key: 'currency', header: 'Currency' },
          { key: 'total_amount', header: 'Total' },
          { key: 'paid_amount', header: 'Paid' },
          { key: 'due_date', header: 'Due Date', render: (r) => new Date(r.due_date).toLocaleDateString() },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
        ]}
      />

      <div>
        <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-slate-700">Payment Receipts</h3>
        <DataTable
          data={payments}
          columns={[
            { key: 'payment_number', header: 'Payment #' },
            { key: 'invoice_number', header: 'Invoice #' },
            { key: 'amount', header: 'Amount' },
            { key: 'payment_mode', header: 'Mode' },
            { key: 'reference_no', header: 'Reference' },
            { key: 'payment_date', header: 'Date', render: (r) => new Date(r.payment_date).toLocaleDateString() },
          ]}
        />
      </div>

      <Modal open={open} title="Record Invoice Payment" onClose={() => setOpen(false)}>
        <form onSubmit={recordPayment} className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Invoice</label>
            <select className="w-full rounded-lg border p-2 text-sm" value={payForm.invoiceId} onChange={(e) => setPayForm({ ...payForm, invoiceId: e.target.value })} required>
              <option value="">Select Unpaid/Partial Invoice</option>
              {invoices.filter((i) => i.status !== 'PAID').map((i) => (
                <option key={i.id} value={i.id}>{i.invoice_number} — Balance: {Number(i.total_amount) - Number(i.paid_amount)} {i.currency}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Payment Amount</label>
            <input type="number" className="w-full rounded-lg border p-2 text-sm" placeholder="Amount" value={payForm.amount} onChange={(e) => setPayForm({ ...payForm, amount: e.target.value })} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Payment Mode</label>
              <input className="w-full rounded-lg border p-2 text-sm" placeholder="NEFT / SWIFT / UPI" value={payForm.paymentMode} onChange={(e) => setPayForm({ ...payForm, paymentMode: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">UTR / Reference #</label>
              <input className="w-full rounded-lg border p-2 text-sm" placeholder="UTR / Ref #" value={payForm.referenceNo} onChange={(e) => setPayForm({ ...payForm, referenceNo: e.target.value })} />
            </div>
          </div>
          <button type="submit" className="w-full rounded-lg bg-[#0099d8] py-2 text-sm font-semibold text-white">Post Payment</button>
        </form>
      </Modal>
    </div>
  );
}
