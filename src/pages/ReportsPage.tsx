import { useEffect, useState } from 'react';
import { Printer } from 'lucide-react';
import { apiFetch, exportToCsv } from '../lib/api';
import { AlertBanner, DataTable, PageHeader, StatusBadge } from '../components/Ui';

export function ReportsPage() {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch('/reports/summary')
      .then(setData)
      .catch((e) => setError(e.message));
  }, []);

  if (error) return <AlertBanner type="error" message={error} />;
  if (!data) return <div className="p-8 text-sm text-slate-500">Generating live department reports...</div>;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Management Reports & Analytics"
        subtitle="Department-wise operational reports with CSV export and print support"
        onExport={() => exportToCsv('brasstech-sales-by-customer.csv', data.salesByCustomer)}
        extra={
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <Printer className="h-4 w-4" />
            Print Report
          </button>
        }
      />

      <div>
        <h3 className="mb-2 text-sm font-bold uppercase tracking-wider text-slate-700">Customer-Wise Sales Summary</h3>
        <DataTable
          data={data.salesByCustomer}
          columns={[
            { key: 'legal_name', header: 'Customer' },
            { key: 'country', header: 'Country' },
            { key: 'currency', header: 'Currency' },
            { key: 'orders', header: 'Orders' },
            { key: 'total_value', header: 'Total Order Value' },
          ]}
        />
      </div>

      <div>
        <h3 className="mb-2 text-sm font-bold uppercase tracking-wider text-slate-700">Production Order Efficiency</h3>
        <DataTable
          data={data.prodEfficiency}
          columns={[
            { key: 'po_prod_number', header: 'Prod Order #' },
            { key: 'product_code', header: 'Product' },
            { key: 'planned_qty', header: 'Planned' },
            { key: 'completed_qty', header: 'Good Qty' },
            { key: 'rejected_qty', header: 'Rejected' },
            { key: 'status', header: 'Status', render: (r: any) => <StatusBadge status={r.status} /> },
          ]}
        />
      </div>

      <div>
        <h3 className="mb-2 text-sm font-bold uppercase tracking-wider text-slate-700">Inventory Valuation by Category</h3>
        <DataTable
          data={data.inventoryVal}
          columns={[
            { key: 'category', header: 'Category' },
            { key: 'sku_count', header: 'SKUs' },
            { key: 'total_qty', header: 'Total Qty' },
            { key: 'total_value', header: 'Valuation (INR)' },
          ]}
        />
      </div>
    </div>
  );
}
