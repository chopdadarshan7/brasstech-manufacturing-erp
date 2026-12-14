import React, { useEffect, useState } from 'react';
import { apiFetch, exportToCsv } from '../lib/api';
import { AlertBanner, DataTable, Modal, PageHeader, StatusBadge } from '../components/Ui';

const SHOWCASE_IMAGES = [
  { title: 'Brass Extruded Rods', src: '/images/products-rods.webp', spec: 'Round, Hex, Square • 4–100 mm • 250+ Tons/month' },
  { title: 'Brass Forged Components', src: '/images/products-forged.webp', spec: 'Hot Forging 100T–400T • 50 g–6 kg' },
  { title: 'CNC Turned & Precision Parts', src: '/images/products-machined.webp', spec: 'Tsugami, DMG, Makino • ±0.01 mm tolerance' },
];

export function ProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState<{ type: 'error' | 'success'; text: string } | null>(null);
  const [form, setForm] = useState({
    productCode: '',
    name: '',
    categoryId: '',
    materialGrade: 'CuZn39Pb3',
    dimensions: '',
    drawingNumber: '',
    standardCost: '100',
    sellingPrice: '165',
  });

  const load = async () => {
    try {
      const [p, c] = await Promise.all([
        apiFetch<any[]>('/engineering/products'),
        apiFetch<any[]>('/engineering/categories'),
      ]);
      setProducts(p);
      setCategories(c);
    } catch (e: any) {
      setMsg({ type: 'error', text: e.message });
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/engineering/products', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          categoryId: Number(form.categoryId),
          standardCost: Number(form.standardCost),
          sellingPrice: Number(form.sellingPrice),
        }),
      });
      setOpen(false);
      setMsg({ type: 'success', text: 'Product added to master catalog.' });
      load();
    } catch (e: any) {
      setMsg({ type: 'error', text: e.message });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Product Master & Categories"
        subtitle="9 Precision Brass Product Families — Extruded Rods, Forged, CNC Turned, Plumbing, HVAC, Gas, Electrical, Fuel & Custom"
        actionLabel="New Product"
        onAction={() => setOpen(true)}
        onExport={() => exportToCsv('brasstech-products.csv', products)}
      />

      {msg && <AlertBanner type={msg.type} message={msg.text} />}

      {/* Official Brasstech Product Showcase */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {SHOWCASE_IMAGES.map((img) => (
          <div key={img.title} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
            <img src={img.src} alt={img.title} className="h-40 w-full object-cover" />
            <div className="p-3.5">
              <p className="text-sm font-bold text-slate-900">{img.title}</p>
              <p className="text-xs text-slate-500">{img.spec}</p>
            </div>
          </div>
        ))}
      </div>

      <DataTable
        data={products}
        columns={[
          { key: 'product_code', header: 'Product Code' },
          { key: 'name', header: 'Product Name' },
          { key: 'category_name', header: 'Category' },
          { key: 'material_grade', header: 'Alloy Grade' },
          { key: 'drawing_number', header: 'Drawing #' },
          { key: 'current_revision', header: 'Rev' },
          { key: 'selling_price', header: 'Selling Price' },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
        ]}
      />

      <Modal open={open} title="Add Product to Master" onClose={() => setOpen(false)}>
        <form onSubmit={handleCreate} className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Product Code</label>
            <input className="w-full rounded-lg border p-2 text-sm" placeholder="e.g. BT-PLUMB-105" value={form.productCode} onChange={(e) => setForm({ ...form, productCode: e.target.value })} required />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Product Name</label>
            <input className="w-full rounded-lg border p-2 text-sm" placeholder="Product Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Product Category</label>
            <select className="w-full rounded-lg border p-2 text-sm" value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} required>
              <option value="">Select Product Category</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Material Grade</label>
              <input className="w-full rounded-lg border p-2 text-sm" placeholder="Material Grade" value={form.materialGrade} onChange={(e) => setForm({ ...form, materialGrade: e.target.value })} required />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Drawing Number</label>
              <input className="w-full rounded-lg border p-2 text-sm" placeholder="Drawing Number" value={form.drawingNumber} onChange={(e) => setForm({ ...form, drawingNumber: e.target.value })} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Standard Cost (INR)</label>
              <input type="number" className="w-full rounded-lg border p-2 text-sm" placeholder="Standard Cost" value={form.standardCost} onChange={(e) => setForm({ ...form, standardCost: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Selling Price (INR)</label>
              <input type="number" className="w-full rounded-lg border p-2 text-sm" placeholder="Selling Price" value={form.sellingPrice} onChange={(e) => setForm({ ...form, sellingPrice: e.target.value })} />
            </div>
          </div>
          <button type="submit" className="w-full rounded-lg bg-[#0099d8] py-2 text-sm font-semibold text-white">Save Product</button>
        </form>
      </Modal>
    </div>
  );
}
