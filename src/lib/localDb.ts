import type { AuthUser } from './api';

const DB_KEY = 'brasstech_erp_local_db_v2';

const ALL_MODULES = [
  'dashboard', 'leads', 'crm', 'traceability', 'products', 'engineering',
  'purchase', 'inventory', 'production', 'machines', 'quality',
  'subcontracting', 'hr', 'finance', 'dispatch', 'reports', 'admin',
];

const ROLE_MODULE_MAP: Record<string, string[]> = {
  SUPER_ADMIN: ALL_MODULES,
  MANAGING_DIRECTOR: ALL_MODULES,
  OPERATIONS_MANAGER: ['dashboard', 'leads', 'crm', 'traceability', 'products', 'engineering', 'purchase', 'inventory', 'production', 'machines', 'quality', 'subcontracting', 'dispatch', 'reports'],
  SALES_MANAGER: ['dashboard', 'leads', 'crm', 'traceability', 'products', 'dispatch', 'reports'],
  SALES_EXECUTIVE: ['dashboard', 'leads', 'crm', 'traceability', 'products', 'reports'],
  PURCHASE_MANAGER: ['dashboard', 'traceability', 'purchase', 'inventory', 'subcontracting', 'reports'],
  PURCHASE_EXECUTIVE: ['dashboard', 'purchase', 'inventory'],
  PRODUCTION_MANAGER: ['dashboard', 'traceability', 'products', 'engineering', 'inventory', 'production', 'machines', 'subcontracting', 'reports'],
  PRODUCTION_SUPERVISOR: ['dashboard', 'traceability', 'inventory', 'production', 'machines', 'quality', 'subcontracting'],
  MACHINE_OPERATOR: ['dashboard', 'production', 'machines'],
  QUALITY_MANAGER: ['dashboard', 'traceability', 'products', 'engineering', 'inventory', 'production', 'quality', 'subcontracting', 'dispatch', 'reports'],
  QUALITY_INSPECTOR: ['dashboard', 'traceability', 'quality', 'production', 'inventory'],
  STORE_MANAGER: ['dashboard', 'traceability', 'inventory', 'purchase', 'production', 'dispatch', 'reports'],
  STORE_EXECUTIVE: ['dashboard', 'inventory', 'purchase'],
  HR_MANAGER: ['dashboard', 'hr', 'reports'],
  ACCOUNTANT: ['dashboard', 'traceability', 'finance', 'purchase', 'crm', 'dispatch', 'reports'],
  DISPATCH_MANAGER: ['dashboard', 'traceability', 'dispatch', 'crm', 'inventory', 'quality', 'reports'],
  MAINTENANCE_MANAGER: ['dashboard', 'machines', 'inventory', 'production', 'reports'],
};

function buildPermissions(roleCode: string): string[] {
  const mods = ROLE_MODULE_MAP[roleCode] || ['dashboard'];
  const perms: string[] = [];
  for (const m of mods) {
    for (const a of ['view', 'create', 'edit', 'approve']) {
      if (a === 'approve' && (roleCode.includes('EXECUTIVE') || roleCode === 'MACHINE_OPERATOR')) continue;
      perms.push(`${m}:${a}`);
    }
  }
  return perms;
}

interface LocalDb {
  nextId: number;
  departments: any[];
  roles: any[];
  users: any[];
  login_history: any[];
  audit_logs: any[];
  notifications: any[];
  employees: any[];
  customers: any[];
  suppliers: any[];
  product_categories: any[];
  products: any[];
  boms: any[];
  routings: any[];
  ecrs: any[];
  rfqs: any[];
  quotations: any[];
  sales_orders: any[];
  inventory_items: any[];
  material_lots: any[];
  inventory_transactions: any[];
  purchase_requisitions: any[];
  purchase_orders: any[];
  goods_receipts: any[];
  machines: any[];
  machine_maintenance: any[];
  production_orders: any[];
  job_cards: any[];
  production_entries: any[];
  inspection_records: any[];
  non_conformances: any[];
  calibration_gauges: any[];
  subcontract_orders: any[];
  dispatches: any[];
  invoices: any[];
  payments: any[];
  leads: any[];
  lead_activities: any[];
  lead_attachments: any[];
}

function createInitialDb(): LocalDb {
  const now = new Date().toISOString();
  const day = (offset: number) => new Date(Date.now() + offset * 86400000).toISOString().slice(0, 10);

  const departments = [
    { id: 1, code: 'ADMIN', name: 'Administration & IT', head_title: 'System Administrator' },
    { id: 2, code: 'MGMT', name: 'Executive Management', head_title: 'Managing Director' },
    { id: 3, code: 'SALES', name: 'CRM & Export Sales', head_title: 'Sales Manager' },
    { id: 4, code: 'ENG', name: 'Product Engineering & Tooling', head_title: 'Engineering Head' },
    { id: 5, code: 'PUR', name: 'Purchase & Vendor Management', head_title: 'Purchase Manager' },
    { id: 6, code: 'STORE', name: 'Stores & Warehouse', head_title: 'Store Manager' },
    { id: 7, code: 'PROD', name: 'Production & Shop Floor', head_title: 'Production Manager' },
    { id: 8, code: 'MAINT', name: 'Plant Maintenance', head_title: 'Maintenance Manager' },
    { id: 9, code: 'QA', name: 'Quality Assurance & Metrology', head_title: 'Quality Manager' },
    { id: 10, code: 'SUBCON', name: 'Subcontracting & Plating', head_title: 'Operations Manager' },
    { id: 11, code: 'HR', name: 'HR & Safety', head_title: 'HR Manager' },
    { id: 12, code: 'FIN', name: 'Finance & Accounts', head_title: 'Accountant' },
    { id: 13, code: 'DISP', name: 'Dispatch & Export Logistics', head_title: 'Dispatch Manager' },
  ];

  const roles = [
    { id: 1, code: 'SUPER_ADMIN', name: 'Super Admin', description: 'Full system administration and configuration' },
    { id: 2, code: 'MANAGING_DIRECTOR', name: 'Managing Director', description: 'Executive oversight and high-value approvals' },
    { id: 3, code: 'OPERATIONS_MANAGER', name: 'Operations Manager', description: 'End-to-end plant operations and planning' },
    { id: 4, code: 'SALES_MANAGER', name: 'Sales Manager', description: 'CRM, quotations, pricing approvals and sales orders' },
    { id: 5, code: 'SALES_EXECUTIVE', name: 'Sales Executive', description: 'Customer inquiries, RFQs and quotation drafts' },
    { id: 6, code: 'PURCHASE_MANAGER', name: 'Purchase Manager', description: 'Supplier approvals, PO approvals and rate contracts' },
    { id: 7, code: 'PURCHASE_EXECUTIVE', name: 'Purchase Executive', description: 'Purchase requisitions, RFQs and PO drafting' },
    { id: 8, code: 'PRODUCTION_MANAGER', name: 'Production Manager', description: 'Production planning, MRP and shop-floor release' },
    { id: 9, code: 'PRODUCTION_SUPERVISOR', name: 'Production Supervisor', description: 'Shift supervision, job cards and WIP transfers' },
    { id: 10, code: 'MACHINE_OPERATOR', name: 'Machine Operator', description: 'Shop-floor production entry and downtime reporting' },
    { id: 11, code: 'QUALITY_MANAGER', name: 'Quality Manager', description: 'QA release, NCR/CAPA, calibration and PPAP' },
    { id: 12, code: 'QUALITY_INSPECTOR', name: 'Quality Inspector', description: 'Incoming, first-off, in-process and final inspection' },
    { id: 13, code: 'STORE_MANAGER', name: 'Store Manager', description: 'Inventory control, material issue and stock adjustment' },
    { id: 14, code: 'STORE_EXECUTIVE', name: 'Store Executive', description: 'GRN receiving, binning and barcode labelling' },
    { id: 15, code: 'HR_MANAGER', name: 'HR Manager', description: 'Employee master, attendance, shifts and training' },
    { id: 16, code: 'ACCOUNTANT', name: 'Accountant', description: 'Invoicing, payments, GST, costing and ledger' },
    { id: 17, code: 'DISPATCH_MANAGER', name: 'Dispatch Manager', description: 'Packing, export documentation and shipment tracking' },
    { id: 18, code: 'MAINTENANCE_MANAGER', name: 'Maintenance Manager', description: 'Preventive maintenance, breakdowns and spares' },
  ];

  const users = [
    { id: 1, username: 'admin', email: 'admin@brasstech.demo', full_name: '[DEMO] System Admin', role_id: 1, role_code: 'SUPER_ADMIN', role_name: 'Super Admin', department_id: 1, department_name: 'Administration & IT', is_active: true, created_at: now },
    { id: 2, username: 'md', email: 'md@brasstech.demo', full_name: '[DEMO] Managing Director', role_id: 2, role_code: 'MANAGING_DIRECTOR', role_name: 'Managing Director', department_id: 2, department_name: 'Executive Management', is_active: true, created_at: now },
    { id: 3, username: 'sales.mgr', email: 'sales@brasstech.demo', full_name: '[DEMO] Sales Manager', role_id: 4, role_code: 'SALES_MANAGER', role_name: 'Sales Manager', department_id: 3, department_name: 'CRM & Export Sales', is_active: true, created_at: now },
    { id: 4, username: 'prod.mgr', email: 'production@brasstech.demo', full_name: '[DEMO] Production Manager', role_id: 8, role_code: 'PRODUCTION_MANAGER', role_name: 'Production Manager', department_id: 7, department_name: 'Production & Shop Floor', is_active: true, created_at: now },
    { id: 5, username: 'qa.mgr', email: 'quality@brasstech.demo', full_name: '[DEMO] Quality Manager', role_id: 11, role_code: 'QUALITY_MANAGER', role_name: 'Quality Manager', department_id: 9, department_name: 'Quality Assurance & Metrology', is_active: true, created_at: now },
    { id: 6, username: 'store.mgr', email: 'stores@brasstech.demo', full_name: '[DEMO] Store Manager', role_id: 13, role_code: 'STORE_MANAGER', role_name: 'Store Manager', department_id: 6, department_name: 'Stores & Warehouse', is_active: true, created_at: now },
    { id: 7, username: 'pur.mgr', email: 'purchase@brasstech.demo', full_name: '[DEMO] Purchase Manager', role_id: 6, role_code: 'PURCHASE_MANAGER', role_name: 'Purchase Manager', department_id: 5, department_name: 'Purchase & Vendor Management', is_active: true, created_at: now },
    { id: 8, username: 'operator1', email: 'operator1@brasstech.demo', full_name: '[DEMO] CNC Operator 1', role_id: 10, role_code: 'MACHINE_OPERATOR', role_name: 'Machine Operator', department_id: 7, department_name: 'Production & Shop Floor', is_active: true, created_at: now },
    { id: 9, username: 'accounts', email: 'accounts@brasstech.demo', full_name: '[DEMO] Accounts Officer', role_id: 16, role_code: 'ACCOUNTANT', role_name: 'Accountant', department_id: 12, department_name: 'Finance & Accounts', is_active: true, created_at: now },
    { id: 10, username: 'dispatch', email: 'dispatch@brasstech.demo', full_name: '[DEMO] Dispatch Manager', role_id: 17, role_code: 'DISPATCH_MANAGER', role_name: 'Dispatch Manager', department_id: 13, department_name: 'Dispatch & Export Logistics', is_active: true, created_at: now },
  ];

  const employees = [
    { id: 1, employee_code: 'DEMO-EMP-001', full_name: '[DEMO] CNC Lead Operator', department_id: 7, department_name: 'Production & Shop Floor', designation: 'Senior CNC Setter', shift_pattern: 'SHIFT_A', joining_date: '2021-04-10', skills: 'CNC Turning, Sliding Head, Fanuc/Mitsubishi', safety_training_status: 'COMPLETED', status: 'ACTIVE' },
    { id: 2, employee_code: 'DEMO-EMP-002', full_name: '[DEMO] Forging Press Operator', department_id: 7, department_name: 'Production & Shop Floor', designation: 'Hot Forging Specialist', shift_pattern: 'SHIFT_A', joining_date: '2020-08-15', skills: '400T Press, Induction Heating', safety_training_status: 'COMPLETED', status: 'ACTIVE' },
    { id: 3, employee_code: 'DEMO-EMP-003', full_name: '[DEMO] Metrology Inspector', department_id: 9, department_name: 'Quality Assurance & Metrology', designation: 'CMM & Quality Inspector', shift_pattern: 'SHIFT_A', joining_date: '2022-01-12', skills: 'Mitutoyo CMM, Contracer CV-2100, SPC, PPAP', safety_training_status: 'COMPLETED', status: 'ACTIVE' },
    { id: 4, employee_code: 'DEMO-EMP-004', full_name: '[DEMO] Extrusion Technician', department_id: 7, department_name: 'Production & Shop Floor', designation: 'Extrusion Line Operator', shift_pattern: 'SHIFT_B', joining_date: '2019-11-01', skills: '650T Brass Extrusion, Billet Heating', safety_training_status: 'COMPLETED', status: 'ACTIVE' },
    { id: 5, employee_code: 'DEMO-EMP-005', full_name: '[DEMO] Stores Keeper', department_id: 6, department_name: 'Stores & Warehouse', designation: 'Warehouse & Dispatch Assistant', shift_pattern: 'SHIFT_A', joining_date: '2023-03-05', skills: 'FIFO, Heat Traceability, Barcode Scanning', safety_training_status: 'COMPLETED', status: 'ACTIVE' },
  ];

  const product_categories = [
    { id: 1, code: 'ROD', name: 'Brass Extruded Rods', description: 'Round, hex, square and custom profiles (4–100 mm)' },
    { id: 2, code: 'FORG', name: 'Brass Forged Components', description: 'Hot-forged blanks for plumbing, valves and gas applications' },
    { id: 3, code: 'CNC', name: 'CNC Turned Components', description: 'Fixed-head and sliding-head precision turned parts (±0.01 mm)' },
    { id: 4, code: 'PLUMB', name: 'Brass Plumbing Components', description: 'Fittings, valves, manifolds, DZR / low-lead parts' },
    { id: 5, code: 'HVAC', name: 'Brass HVAC Components', description: 'Flare fittings, hose barbs, Schrader bodies, service valves' },
    { id: 6, code: 'GAS', name: 'Brass Gas Fittings', description: 'LPG/CNG/natural-gas fittings, regulators, adapters' },
    { id: 7, code: 'ELEC', name: 'Brass Electrical Components', description: 'Terminals, neutral links, cable glands, transformer parts' },
    { id: 8, code: 'FUEL', name: 'Brass Fuel Dispenser Components', description: 'Nozzles, swivels, breakaways and meter parts' },
    { id: 9, code: 'CUST', name: 'Custom Precision Components', description: 'Made against customer drawings with PPAP/FAI' },
  ];

  const products = [
    { id: 1, product_code: 'BT-GAS-101', name: '[DEMO] CNG High-Pressure Regulator Body', category_id: 6, category_name: 'Brass Gas Fittings', material_grade: 'CuZn39Pb3 (CW614N)', dimensions: 'OD 34mm x L 52mm', drawing_number: 'DRW-BT-101', current_revision: 'R01', standard_cost: 185, selling_price: 295, status: 'ACTIVE' },
    { id: 2, product_code: 'BT-HVAC-204', name: '[DEMO] HVAC Brass Flare Tee 3/8"', category_id: 5, category_name: 'Brass HVAC Components', material_grade: 'CuZn40Pb2 (CW617N)', dimensions: '3/8" SAE Flare', drawing_number: 'DRW-BT-204', current_revision: 'R01', standard_cost: 92, selling_price: 155, status: 'ACTIVE' },
    { id: 3, product_code: 'BT-FUEL-309', name: '[DEMO] Fuel Dispenser Swivel Coupling', category_id: 8, category_name: 'Brass Fuel Dispenser Components', material_grade: 'CuZn39Pb3', dimensions: '1" BSP Swivel', drawing_number: 'DRW-BT-309', current_revision: 'R01', standard_cost: 310, selling_price: 485, status: 'ACTIVE' },
    { id: 4, product_code: 'BT-ELEC-412', name: '[DEMO] Transformer Brass Terminal Stud M12', category_id: 7, category_name: 'Brass Electrical Components', material_grade: 'Cu-ETP / CuZn37', dimensions: 'M12 x 85mm', drawing_number: 'DRW-BT-412', current_revision: 'R01', standard_cost: 140, selling_price: 225, status: 'ACTIVE' },
    { id: 5, product_code: 'BT-ROD-501', name: '[DEMO] Hex Brass Extruded Rod 22mm', category_id: 1, category_name: 'Brass Extruded Rods', material_grade: 'CuZn39Pb3', dimensions: '22mm Hex x 3000mm', drawing_number: 'DRW-BT-501', current_revision: 'R01', standard_cost: 6200, selling_price: 7450, status: 'ACTIVE' },
  ];

  const boms = [
    {
      id: 1, product_id: 1, product_code: 'BT-GAS-101', product_name: '[DEMO] CNG High-Pressure Regulator Body', bom_code: 'BOM-BT-GAS-101', revision: 'R01',
      items: [{ id: 1, material_code: 'RM-BRASS-BILLET-39', material_name: '[DEMO] Brass Billet CuZn39Pb3', material_grade: 'CuZn39Pb3', qty_per_unit: 0.28, uom: 'KG', scrap_allowance_pct: 4.5 }],
    },
  ];

  const routings = [
    {
      id: 1, product_id: 1, product_code: 'BT-GAS-101', product_name: '[DEMO] CNG High-Pressure Regulator Body', routing_code: 'RT-BT-GAS-101', revision: 'R01',
      operations: [
        { seq_no: 10, process_name: 'Hot Forging', work_center: 'FORG-PRESS-400T', setup_time_min: 30, cycle_time_sec: 12 },
        { seq_no: 20, process_name: 'CNC Turning', work_center: 'CNC-TURN-TSUGAMI', setup_time_min: 25, cycle_time_sec: 42 },
        { seq_no: 30, process_name: 'VMC Machining', work_center: 'VMC-DMG-5AXIS', setup_time_min: 20, cycle_time_sec: 35 },
        { seq_no: 40, process_name: 'Surface Finishing', work_center: 'SUBCON-NICKEL-PLATE', setup_time_min: 0, cycle_time_sec: 0 },
        { seq_no: 50, process_name: 'Quality Inspection', work_center: 'QA-CMM-PRESSURE', setup_time_min: 10, cycle_time_sec: 20 },
      ],
    },
  ];

  const customers = [
    { id: 1, customer_code: 'DEMO-CUST-01', legal_name: '[DEMO] EuroValve GmbH', category: 'Automotive & Gas OEM', country: 'Germany', currency: 'EUR', payment_terms: 'Net 45 Days', incoterms: 'CIF Hamburg', contact_person: '[DEMO] Procurement Lead', email: 'buyer@eurovalve.demo', status: 'ACTIVE' },
    { id: 2, customer_code: 'DEMO-CUST-02', legal_name: '[DEMO] Bharat Fuel Systems Ltd.', category: 'Fuel Dispenser OEM', country: 'India', currency: 'INR', payment_terms: 'Net 30 Days', incoterms: 'EXW Jamnagar', contact_person: '[DEMO] Sourcing Head', email: 'sourcing@bharatfuel.demo', status: 'ACTIVE' },
  ];

  const suppliers = [
    { id: 1, supplier_code: 'DEMO-SUP-01', legal_name: '[DEMO] Gujarat Brass Metals Pvt Ltd', category: 'Brass Billets & Rods', is_subcontractor: false, country: 'India', payment_terms: 'Net 30 Days', lead_time_days: 5, rating: 4.8, approved_status: 'APPROVED' },
    { id: 2, supplier_code: 'DEMO-SUB-01', legal_name: '[DEMO] Saurashtra Electroplaters', category: 'Nickel & Chrome Plating', is_subcontractor: true, country: 'India', payment_terms: 'Net 15 Days', lead_time_days: 4, rating: 4.65, approved_status: 'APPROVED' },
  ];

  const inventory_items = [
    { id: 1, item_code: 'RM-BRASS-BILLET-39', name: '[DEMO] Brass Billet CuZn39Pb3', category: 'RAW_MATERIAL', material_grade: 'CuZn39Pb3', uom: 'KG', current_stock: 4250, min_stock: 1000, reorder_level: 1500, unit_cost: 560, warehouse_name: 'Raw Material Yard - Dared GIDC', bin_code: 'RM-A-01' },
    { id: 2, item_code: 'FG-BT-GAS-101', name: '[DEMO] Finished CNG Regulator Body', category: 'FINISHED_GOODS', material_grade: 'CuZn39Pb3', uom: 'PCS', current_stock: 640, min_stock: 100, reorder_level: 200, unit_cost: 185, warehouse_name: 'Finished Goods & Export Store', bin_code: 'FG-EXP-01' },
  ];

  const material_lots = [
    { id: 1, lot_number: 'LOT-2026-001', heat_number: 'HT-CW614N-8841', supplier_lot_no: 'GBM-26-441', inventory_item_id: 1, item_code: 'RM-BRASS-BILLET-39', item_name: '[DEMO] Brass Billet CuZn39Pb3', supplier_id: 1, supplier_name: '[DEMO] Gujarat Brass Metals Pvt Ltd', alloy_grade: 'CuZn39Pb3', received_qty: 4250, available_qty: 3970, uom: 'KG', barcode_value: 'BT-LOT-2026-001-HT8841', mill_cert_ref: 'MTC-AMETEK-8841', qc_status: 'APPROVED' },
  ];

  const machines = [
    { id: 1, machine_code: 'MC-CNC-01', name: 'Tsugami CNC Turning Center #01', category: 'CNC_TURNING', manufacturer: 'Tsugami - Japan', capacity_spec: 'Ø8–65 mm, ±0.02 mm', status: 'RUNNING', utilization_pct: 89.5 },
    { id: 2, machine_code: 'MC-SLD-01', name: 'Tsugami Sliding Head Swiss Lathe #01', category: 'CNC_SLIDING_HEAD', manufacturer: 'Tsugami - Japan', capacity_spec: 'Ø3–32 mm, ±0.01 mm', status: 'RUNNING', utilization_pct: 92.0 },
    { id: 3, machine_code: 'MC-VMC-01', name: 'DMG 5-Axis VMC Cell #01', category: 'VMC', manufacturer: 'DMG - Germany', capacity_spec: '3/4/5 Axis Milling Cell', status: 'RUNNING', utilization_pct: 84.0 },
    { id: 4, machine_code: 'MC-FRG-01', name: 'Horizontal Core Hot Forging Press 400T', category: 'FORGING_PRESS', manufacturer: 'Induction + 400T Press', capacity_spec: '50 g–6 kg Forging', status: 'IDLE', utilization_pct: 71.0 },
    { id: 5, machine_code: 'MC-EXT-01', name: '650-Ton Brass Extrusion Press', category: 'EXTRUSION', manufacturer: 'Continuous Casting + 650T', capacity_spec: '5–100 mm, 250T/month', status: 'RUNNING', utilization_pct: 86.0 },
  ];

  const calibration_gauges = [
    { id: 1, gauge_code: 'CAL-CMM-01', name: 'Mitutoyo Coordinate Measuring Machine (CMM)', equipment_type: 'CMM (±2 µm)', last_calibrated: day(-60), next_due_date: day(305), status: 'CALIBRATED' },
    { id: 2, gauge_code: 'CAL-CNT-01', name: 'Mitutoyo Contracer CV-2100', equipment_type: 'Contour Measuring', last_calibrated: day(-45), next_due_date: day(320), status: 'CALIBRATED' },
    { id: 3, gauge_code: 'CAL-VIS-01', name: 'Sipcon Vision Measuring System', equipment_type: 'Optical Profile Projector', last_calibrated: day(-90), next_due_date: day(275), status: 'CALIBRATED' },
    { id: 4, gauge_code: 'CAL-SPE-01', name: 'AMETEK Germany Chemical Spectrometer', equipment_type: 'Spectro Analysis', last_calibrated: day(-30), next_due_date: day(335), status: 'CALIBRATED' },
  ];

  const rfqs = [
    { id: 1, rfq_number: 'RFQ-2026-001', customer_id: 1, customer_name: '[DEMO] EuroValve GmbH', product_id: 1, product_code: 'BT-GAS-101', quantity: 2000, target_price: 290, delivery_due_date: day(25), engineering_feasibility: 'FEASIBLE', status: 'QUOTED' },
  ];

  const quotations = [
    { id: 1, quote_number: 'QT-2026-001', revision: 1, rfq_id: 1, customer_id: 1, customer_name: '[DEMO] EuroValve GmbH', currency: 'EUR', total_amount: 590000, valid_until: day(30), payment_terms: 'Net 45 Days', status: 'APPROVED', created_by: 3 },
  ];

  const sales_orders = [
    {
      id: 1, so_number: 'SO-2026-001', customer_po_number: 'PO-EURO-2026-441', lead_id: 1, quotation_id: 1, customer_id: 1, customer_name: '[DEMO] EuroValve GmbH', country: 'Germany', order_date: day(-5), delivery_date: day(20), currency: 'EUR', total_amount: 590000, payment_terms: 'Net 45 Days', status: 'IN_PRODUCTION',
      items: [{ id: 1, product_id: 1, product_code: 'BT-GAS-101', product_name: '[DEMO] CNG High-Pressure Regulator Body', drawing_number: 'DRW-BT-101', current_revision: 'R01', ordered_qty: 2000, dispatched_qty: 0, unit_price: 295, line_total: 590000 }],
    },
    {
      id: 2, so_number: 'SO-2026-002', customer_po_number: 'PO-BFS-2026-108', lead_id: null, quotation_id: null, customer_id: 2, customer_name: '[DEMO] Bharat Fuel Systems Ltd.', country: 'India', order_date: day(-2), delivery_date: day(10), currency: 'INR', total_amount: 485000, payment_terms: 'Net 30 Days', status: 'CONFIRMED',
      items: [{ id: 2, product_id: 3, product_code: 'BT-FUEL-309', product_name: '[DEMO] Fuel Dispenser Swivel Coupling', drawing_number: 'DRW-BT-309', current_revision: 'R01', ordered_qty: 1000, dispatched_qty: 0, unit_price: 485, line_total: 485000 }],
    },
  ];

  const production_orders = [
    { id: 1, po_prod_number: 'PO-PRD-2026-001', sales_order_id: 1, so_number: 'SO-2026-001', product_id: 1, product_code: 'BT-GAS-101', product_name: '[DEMO] CNG High-Pressure Regulator Body', planned_qty: 2000, completed_qty: 2000, rejected_qty: 18, material_lot_id: 1, lot_number: 'LOT-2026-001', heat_number: 'HT-CW614N-8841', material_supplier_name: '[DEMO] Gujarat Brass Metals Pvt Ltd', planned_start_date: day(-5), planned_end_date: day(5), status: 'COMPLETED' },
    { id: 2, po_prod_number: 'PO-PRD-2026-002', sales_order_id: 2, so_number: 'SO-2026-002', product_id: 3, product_code: 'BT-FUEL-309', product_name: '[DEMO] Fuel Dispenser Swivel Coupling', planned_qty: 1000, completed_qty: 450, rejected_qty: 4, material_lot_id: 1, lot_number: 'LOT-2026-001', heat_number: 'HT-CW614N-8841', material_supplier_name: '[DEMO] Gujarat Brass Metals Pvt Ltd', planned_start_date: day(-2), planned_end_date: day(10), status: 'IN_PROGRESS' },
  ];

  const job_cards = [
    { id: 1, job_card_number: 'JC-2026-001-10', production_order_id: 1, po_prod_number: 'PO-PRD-2026-001', product_code: 'BT-GAS-101', product_name: '[DEMO] CNG High-Pressure Regulator Body', operation_seq: 10, process_name: 'Hot Forging', machine_id: 4, machine_code: 'MC-FRG-01', machine_name: 'Horizontal Core Hot Forging Press 400T', operator_id: 2, operator_name: '[DEMO] Forging Press Operator', shift_code: 'SHIFT_A', target_qty: 2000, good_qty: 1985, rejected_qty: 15, rework_qty: 0, scrap_qty: 0, status: 'COMPLETED' },
    { id: 2, job_card_number: 'JC-2026-001-20', production_order_id: 1, po_prod_number: 'PO-PRD-2026-001', product_code: 'BT-GAS-101', product_name: '[DEMO] CNG High-Pressure Regulator Body', operation_seq: 20, process_name: 'CNC Turning', machine_id: 1, machine_code: 'MC-CNC-01', machine_name: 'Tsugami CNC Turning Center #01', operator_id: 1, operator_name: '[DEMO] CNC Lead Operator', shift_code: 'SHIFT_A', target_qty: 1985, good_qty: 1250, rejected_qty: 3, rework_qty: 0, scrap_qty: 0, status: 'RUNNING' },
  ];

  const inspection_records = [
    { id: 1, inspection_number: 'INS-2026-001', inspection_type: 'INCOMING', reference_type: 'GRN', reference_id: 1, product_id: 1, product_code: 'BT-GAS-101', material_lot_id: 1, lot_number: 'LOT-2026-001', heat_number: 'HT-CW614N-8841', inspected_qty: 4250, passed_qty: 4250, failed_qty: 0, readings_summary: 'AMETEK Spectro CuZn39Pb3 verified; Heat HT-CW614N-8841 passed', result: 'PASSED', qa_released: true, inspector_name: '[DEMO] Quality Manager', inspected_at: now },
    { id: 2, inspection_number: 'INS-2026-002', inspection_type: 'FINAL', reference_type: 'PRODUCTION_ORDER', reference_id: 1, product_id: 1, product_code: 'BT-GAS-101', material_lot_id: 1, lot_number: 'LOT-2026-001', heat_number: 'HT-CW614N-8841', inspected_qty: 2000, passed_qty: 1982, failed_qty: 18, readings_summary: 'CMM ±0.01 mm & 35,000 Psi pressure test passed — Lot Released', result: 'PASSED', qa_released: true, inspector_name: '[DEMO] Quality Manager', inspected_at: now },
  ];

  const subcontract_orders = [
    { id: 1, challan_number: 'SC-2026-001', production_order_id: 1, po_prod_number: 'PO-PRD-2026-001', supplier_id: 2, vendor_name: '[DEMO] Saurashtra Electroplaters', product_id: 1, product_code: 'BT-GAS-101', product_name: '[DEMO] CNG High-Pressure Regulator Body', plating_type: 'NICKEL', qty_sent: 600, qty_received: 0, qty_rejected: 0, sent_date: day(-1), expected_return_date: day(4), status: 'SENT' },
  ];

  const invoices = [
    { id: 1, invoice_number: 'INV-EXP-2026-001', invoice_type: 'CUSTOMER_SALES', customer_id: 1, customer_name: '[DEMO] EuroValve GmbH', sales_order_id: 1, so_number: 'SO-2026-001', currency: 'EUR', subtotal: 295000, gst_amount: 0, total_amount: 295000, paid_amount: 150000, due_date: day(30), status: 'PARTIAL' },
  ];

  const notifications = [
    { id: 1, title: 'Heat Lot HT-CW614N-8841 Approved', message: 'Incoming AMETEK Spectro check passed for 4,250 kg CuZn39Pb3 billets.', severity: 'INFO', is_read: false },
    { id: 2, title: 'Subcontract Challan SC-2026-001 Due', message: '600 pcs Nickel Plating batch at Saurashtra Electroplaters due in 4 days.', severity: 'WARNING', is_read: false },
  ];

  const leads = [
    { id: 1, lead_number: 'LD-2026-001', company_name: '[DEMO] EuroValve GmbH', contact_person: '[DEMO] Klaus Weber', phone: '+49-40-555019', email: 'k.weber@eurovalve.demo', country: 'Germany', address: 'Hamburg Industrial Park, Germany', requirements: 'High-pressure CNG regulator brass bodies (CuZn39Pb3), 2,000 pcs/batch', lead_source: 'EXHIBITION', assigned_to: 3, assigned_name: '[DEMO] Sales Manager', status: 'CONVERTED', expected_value: 590000, currency: 'EUR', conversion_probability: 100, next_follow_up_date: null, lost_reason: null, converted_customer_id: 1, converted_customer_name: '[DEMO] EuroValve GmbH', converted_quotation_id: 1, quote_number: 'QT-2026-001', created_at: now },
    { id: 2, lead_number: 'LD-2026-002', company_name: '[DEMO] Nordic HVAC Controls AB', contact_person: '[DEMO] Astrid Lindqvist', phone: '+46-8-555120', email: 'astrid@nordichvac.demo', country: 'Sweden', address: 'Stockholm, Sweden', requirements: 'Brass HVAC flare tees & Schrader valve bodies, annual contract 15,000 pcs', lead_source: 'WEBSITE', assigned_to: 3, assigned_name: '[DEMO] Sales Manager', status: 'QUALIFIED', expected_value: 42000, currency: 'EUR', conversion_probability: 75, next_follow_up_date: day(4), lost_reason: null, converted_customer_id: null, converted_quotation_id: null, created_at: now },
    { id: 3, lead_number: 'LD-2026-003', company_name: '[DEMO] Gulf PetroFlow LLC', contact_person: '[DEMO] Tariq Al-Mansoor', phone: '+971-4-555890', email: 'procurement@gulfpetro.demo', country: 'UAE', address: 'Jebel Ali Free Zone, Dubai', requirements: 'Fuel dispenser swivel couplings & breakaway brass components', lead_source: 'WHATSAPP', assigned_to: 3, assigned_name: '[DEMO] Sales Manager', status: 'QUOTATION_SENT', expected_value: 85000, currency: 'USD', conversion_probability: 65, next_follow_up_date: day(2), lost_reason: null, converted_customer_id: null, converted_quotation_id: null, created_at: now },
    { id: 4, lead_number: 'LD-2026-004', company_name: '[DEMO] Precision Switchgear India', contact_person: '[DEMO] Rajesh Patel (Demo)', phone: '+91-22-5550144', email: 'sourcing@precisionswitch.demo', country: 'India', address: 'Pune MIDC, Maharashtra', requirements: 'Transformer brass terminal studs M12 & neutral links (tin plated)', lead_source: 'REFERRAL', assigned_to: 3, assigned_name: '[DEMO] Sales Manager', status: 'NEW', expected_value: 680000, currency: 'INR', conversion_probability: 30, next_follow_up_date: day(1), lost_reason: null, converted_customer_id: null, converted_quotation_id: null, created_at: now },
    { id: 5, lead_number: 'LD-2026-005', company_name: '[DEMO] Alpine Plumbing AG', contact_person: '[DEMO] Lukas Meier', phone: '+41-44-555771', email: 'l.meier@alpineplumb.demo', country: 'Switzerland', address: 'Zurich, Switzerland', requirements: 'DZR low-lead brass plumbing manifolds', lead_source: 'EMAIL', assigned_to: 3, assigned_name: '[DEMO] Sales Manager', status: 'LOST', expected_value: 28000, currency: 'EUR', conversion_probability: 0, next_follow_up_date: null, lost_reason: 'Customer postponed new product launch to Q3 2027', converted_customer_id: null, converted_quotation_id: null, created_at: now },
  ];

  const lead_activities = leads.map((l, idx) => ({
    id: idx + 1,
    lead_id: l.id,
    activity_type: 'CALL',
    summary: 'Initial discovery call regarding brass alloy & tolerance specs',
    outcome: 'Positive interest; drawing requested',
    follow_up_date: day(3),
    created_at: now,
  }));

  const lead_attachments = leads.map((l, idx) => ({
    id: idx + 1,
    lead_id: l.id,
    file_name: 'Customer_Enquiry_Drawing_RevA.pdf',
    file_type: 'application/pdf',
    file_size_kb: 420,
    notes: '2D dimensional drawing with tolerance ±0.02 mm',
    created_at: now,
  }));

  return {
    nextId: 100,
    departments,
    roles,
    users,
    login_history: [],
    audit_logs: [
      { id: 1, username: 'admin', module_key: 'admin', action: 'SYSTEM_INIT', entity_type: 'database', entity_id: '1', created_at: now },
    ],
    notifications,
    employees,
    customers,
    suppliers,
    product_categories,
    products,
    boms,
    routings,
    ecrs: [],
    rfqs,
    quotations,
    sales_orders,
    inventory_items,
    material_lots,
    inventory_transactions: [],
    purchase_requisitions: [],
    purchase_orders: [],
    goods_receipts: [],
    machines,
    machine_maintenance: [],
    production_orders,
    job_cards,
    production_entries: [],
    inspection_records,
    non_conformances: [],
    calibration_gauges,
    subcontract_orders,
    dispatches: [],
    invoices,
    payments: [],
    leads,
    lead_activities,
    lead_attachments,
  };
}

function loadDb(): LocalDb {
  const raw = localStorage.getItem(DB_KEY);
  if (raw) {
    try {
      return JSON.parse(raw) as LocalDb;
    } catch {
      // fall through to reseed
    }
  }
  const fresh = createInitialDb();
  localStorage.setItem(DB_KEY, JSON.stringify(fresh));
  return fresh;
}

function saveDb(db: LocalDb) {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
}

function nextId(db: LocalDb): number {
  db.nextId += 1;
  return db.nextId;
}

function audit(db: LocalDb, user: AuthUser | null, module_key: string, action: string, entity_type: string, entity_id: string | number, details?: unknown) {
  db.audit_logs.unshift({
    id: nextId(db),
    username: user?.username || 'system',
    module_key,
    action,
    entity_type,
    entity_id: String(entity_id),
    details,
    created_at: new Date().toISOString(),
  });
}

function checkPerm(user: AuthUser | null, mod: string, action = 'view') {
  if (!user) throw new Error('Session expired. Please log in again.');
  if (user.roleCode === 'SUPER_ADMIN' || user.roleCode === 'MANAGING_DIRECTOR') return;
  if (!user.permissions.includes(`${mod}:${action}`)) {
    throw new Error(`Forbidden: role ${user.roleName} lacks ${mod}:${action}`);
  }
}

function getOrderPaymentStatus(db: LocalDb, salesOrderId: number) {
  const orderInvoices = db.invoices.filter((i) => i.invoice_type === 'CUSTOMER_SALES' && i.sales_order_id === salesOrderId);
  if (orderInvoices.length === 0) return { payment_status: 'UNPAID', invoiced_amount: 0, paid_amount: 0 };
  const invoiced_amount = orderInvoices.reduce((s, i) => s + Number(i.total_amount || 0), 0);
  const paid_amount = orderInvoices.reduce((s, i) => s + Number(i.paid_amount || 0), 0);
  const payment_status = paid_amount <= 0 ? 'UNPAID' : paid_amount >= invoiced_amount ? 'PAID' : 'PARTIAL';
  return { payment_status, invoiced_amount, paid_amount };
}

function getCustomerPaymentSummary(db: LocalDb, customerId: number | null | undefined) {
  if (!customerId) return null;
  const custInvoices = db.invoices.filter((i) => i.invoice_type === 'CUSTOMER_SALES' && i.customer_id === customerId);
  if (custInvoices.length === 0) {
    return { invoice_count: 0, total_invoiced: 0, total_paid: 0, balance_due: 0, currency: 'INR', payment_status: 'NO_INVOICE' };
  }
  const total_invoiced = custInvoices.reduce((s, i) => s + Number(i.total_amount || 0), 0);
  const total_paid = custInvoices.reduce((s, i) => s + Number(i.paid_amount || 0), 0);
  const balance_due = Math.max(0, total_invoiced - total_paid);
  const payment_status = total_paid <= 0 ? 'UNPAID' : balance_due <= 0 ? 'PAID' : 'PARTIAL';
  return {
    invoice_count: custInvoices.length,
    total_invoiced,
    total_paid,
    balance_due,
    currency: custInvoices[0].currency || 'INR',
    payment_status,
  };
}

export async function handleLocalApi<T = unknown>(
  rawPath: string,
  options: RequestInit = {},
  currentUser: AuthUser | null,
): Promise<T> {
  const [pathOnly, queryString] = rawPath.split('?');
  const params = new URLSearchParams(queryString || '');
  const method = (options.method || 'GET').toUpperCase();
  const body = options.body ? JSON.parse(String(options.body)) : {};
  const db = loadDb();

  // AUTH
  if (pathOnly === '/auth/login' && method === 'POST') {
    const u = db.users.find((x) => (x.username === body.username || x.email === body.username) && x.is_active);
    if (!u || body.password !== 'Brasstech@2026') {
      db.login_history.unshift({ id: nextId(db), username: body.username || '', status: 'FAILED', ip_address: '127.0.0.1', created_at: new Date().toISOString() });
      saveDb(db);
      throw new Error('Invalid credentials or inactive account');
    }
    const authUser: AuthUser = {
      id: u.id,
      username: u.username,
      email: u.email,
      fullName: u.full_name,
      roleCode: u.role_code,
      roleName: u.role_name,
      departmentId: u.department_id,
      permissions: buildPermissions(u.role_code),
    };
    db.login_history.unshift({ id: nextId(db), username: u.username, status: 'SUCCESS', ip_address: '127.0.0.1', created_at: new Date().toISOString() });
    audit(db, authUser, 'admin', 'LOGIN', 'user', u.id);
    saveDb(db);
    return { token: `local-jwt-${u.username}`, user: authUser } as T;
  }

  if (pathOnly === '/auth/logout' && method === 'POST') {
    if (currentUser) audit(db, currentUser, 'admin', 'LOGOUT', 'user', currentUser.id);
    saveDb(db);
    return { ok: true } as T;
  }

  // DASHBOARD
  if (pathOnly === '/dashboard/overview') {
    checkPerm(currentUser, 'dashboard', 'view');
    const totalGood = db.production_orders.reduce((s, p) => s + Number(p.completed_qty || 0), 0);
    const totalRej = db.production_orders.reduce((s, p) => s + Number(p.rejected_qty || 0), 0);
    const rejectionRate = totalGood + totalRej > 0 ? Number(((totalRej / (totalGood + totalRej)) * 100).toFixed(2)) : 0;

    return {
      kpis: {
        totalEmployees: db.employees.filter((e) => e.status === 'ACTIVE').length,
        totalCustomers: db.customers.filter((c) => c.status === 'ACTIVE').length,
        totalSuppliers: db.suppliers.filter((s) => s.approved_status === 'APPROVED').length,
        activeOrders: db.sales_orders.filter((s) => ['CONFIRMED', 'IN_PRODUCTION'].includes(s.status)).length,
        pendingOrders: db.sales_orders.filter((s) => s.status === 'CONFIRMED').length,
        completedOrders: db.sales_orders.filter((s) => ['DISPATCHED', 'COMPLETED'].includes(s.status)).length,
        rawMaterialStock: db.inventory_items.filter((i) => i.category === 'RAW_MATERIAL').reduce((s, i) => s + Number(i.current_stock), 0),
        wipStock: db.inventory_items.filter((i) => i.category === 'WIP').reduce((s, i) => s + Number(i.current_stock), 0),
        finishedGoodsStock: db.inventory_items.filter((i) => i.category === 'FINISHED_GOODS').reduce((s, i) => s + Number(i.current_stock), 0),
        machineUtilization: Number((db.machines.reduce((s, m) => s + Number(m.utilization_pct), 0) / Math.max(1, db.machines.length)).toFixed(1)),
        rejectionRate,
        monthlySales: db.invoices.filter((i) => i.invoice_type === 'CUSTOMER_SALES').reduce((s, i) => s + Number(i.total_amount), 0),
        monthlyPurchases: db.purchase_orders.reduce((s, p) => s + Number(p.total_amount), 0),
        outstandingPayments: db.invoices.filter((i) => i.invoice_type === 'CUSTOMER_SALES' && i.status !== 'PAID').reduce((s, i) => s + (Number(i.total_amount) - Number(i.paid_amount)), 0),
      },
      charts: {
        salesVsPurchases: [
          { month: 'Jul', sales: 950000, purchases: 1010000 },
          { month: 'Aug', sales: 960000, purchases: 910000 },
          { month: 'Sep', sales: 1420000, purchases: 610000 },
          { month: 'Oct', sales: 1360000, purchases: 940000 },
          { month: 'Nov', sales: 1290000, purchases: 850000 },
          {
            month: 'Dec',
            sales: db.invoices.filter((i) => i.invoice_type === 'CUSTOMER_SALES').reduce((s, i) => s + Number(i.total_amount), 0) || 590000,
            purchases: db.purchase_orders.reduce((s, p) => s + Number(p.total_amount), 0) || 380000,
          },
        ],
        productSales: db.product_categories.slice(0, 6).map((c) => ({
          category: c.name,
          revenue: String(db.sales_orders.reduce((sum, so) => sum + (so.items || []).filter((it: any) => db.products.find((p) => p.id === it.product_id)?.category_id === c.id).reduce((s2: number, it: any) => s2 + Number(it.line_total || 0), 0), 0)),
        })),
        customerSales: db.customers.map((c) => ({
          customer: c.legal_name,
          revenue: String(db.sales_orders.filter((s) => s.customer_id === c.id).reduce((sum, s) => sum + Number(s.total_amount), 0)),
        })),
        machineUtilization: Object.entries(
          db.machines.reduce((acc: Record<string, number[]>, m) => {
            acc[m.category] = acc[m.category] || [];
            acc[m.category].push(Number(m.utilization_pct));
            return acc;
          }, {}),
        ).map(([category, vals]) => ({
          category,
          count: vals.length,
          utilization: (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1),
        })),
      },
      upcomingDeliveries: db.sales_orders.slice(0, 5).map((so) => ({ ...so, ...getOrderPaymentStatus(db, so.id) })),
      lowStockAlerts: db.inventory_items.filter((i) => i.current_stock <= i.reorder_level).slice(0, 5),
      notifications: db.notifications.slice(0, 8),
      recentAudit: db.audit_logs.slice(0, 8),
    } as T;
  }

  // LEADS
  if (pathOnly === '/leads/dashboard') {
    checkPerm(currentUser, 'leads', 'view');
    const total_leads = db.leads.length;
    const new_leads = db.leads.filter((l) => l.status === 'NEW').length;
    const active_leads = db.leads.filter((l) => ['NEW', 'CONTACTED', 'QUALIFIED', 'QUOTATION_SENT', 'NEGOTIATION'].includes(l.status)).length;
    const qualified_leads = db.leads.filter((l) => l.status === 'QUALIFIED').length;
    const converted_leads = db.leads.filter((l) => l.status === 'CONVERTED').length;
    const lost_leads = db.leads.filter((l) => l.status === 'LOST').length;
    const conversion_rate = total_leads > 0 ? Number(((converted_leads / total_leads) * 100).toFixed(1)) : 0;

    const srcMap: Record<string, number> = {};
    const empMap: Record<string, { total: number; converted: number }> = {};
    for (const l of db.leads) {
      srcMap[l.lead_source] = (srcMap[l.lead_source] || 0) + 1;
      const sp = l.assigned_name || 'Unassigned';
      empMap[sp] = empMap[sp] || { total: 0, converted: 0 };
      empMap[sp].total += 1;
      if (l.status === 'CONVERTED') empMap[sp].converted += 1;
    }

    return {
      kpis: { total_leads, new_leads, active_leads, qualified_leads, converted_leads, lost_leads, conversion_rate },
      bySource: Object.entries(srcMap).map(([source, count]) => ({ source, count })),
      byEmployee: Object.entries(empMap).map(([salesperson, v]) => ({ salesperson, ...v })),
      upcomingFollowUps: db.leads.filter((l) => l.next_follow_up_date && !['CONVERTED', 'LOST'].includes(l.status)).slice(0, 8),
    } as T;
  }

  if (pathOnly === '/leads/sales-team') {
    checkPerm(currentUser, 'leads', 'view');
    return db.users.filter((u) => u.is_active) as T;
  }

  if (pathOnly === '/leads' && method === 'GET') {
    checkPerm(currentUser, 'leads', 'view');
    let rows = db.leads.map((l) => ({
      ...l,
      payment_summary: getCustomerPaymentSummary(db, l.converted_customer_id),
    }));
    const q = (params.get('q') || '').toLowerCase();
    const status = params.get('status');
    const source = params.get('source');
    if (q) rows = rows.filter((l) => [l.lead_number, l.company_name, l.contact_person, l.email].some((v) => String(v || '').toLowerCase().includes(q)));
    if (status) rows = rows.filter((l) => l.status === status);
    if (source) rows = rows.filter((l) => l.lead_source === source);
    const page = Math.max(1, Number(params.get('page')) || 1);
    const limit = Math.max(1, Number(params.get('limit')) || 20);
    return { data: rows.slice((page - 1) * limit, page * limit), total: rows.length, page, limit } as T;
  }

  if (pathOnly === '/leads' && method === 'POST') {
    checkPerm(currentUser, 'leads', 'create');
    const assignee = db.users.find((u) => u.id === body.assignedTo);
    const id = nextId(db);
    const lead = {
      id,
      lead_number: `LD-2026-${String(id).padStart(3, '0')}`,
      company_name: body.companyName,
      contact_person: body.contactPerson,
      phone: body.phone || null,
      email: body.email || null,
      country: body.country || 'India',
      address: body.address || null,
      requirements: body.requirements || null,
      lead_source: body.leadSource || 'WEBSITE',
      assigned_to: assignee?.id ?? currentUser?.id ?? null,
      assigned_name: assignee?.full_name ?? currentUser?.fullName ?? null,
      status: body.status || 'NEW',
      expected_value: Number(body.expectedValue || 0),
      currency: body.currency || 'INR',
      conversion_probability: Number(body.conversionProbability || 25),
      next_follow_up_date: body.nextFollowUpDate || null,
      lost_reason: null,
      converted_customer_id: null,
      converted_quotation_id: null,
      created_at: new Date().toISOString(),
    };
    db.leads.unshift(lead);
    audit(db, currentUser, 'leads', 'CREATE_LEAD', 'lead', id);
    saveDb(db);
    return lead as T;
  }

  const leadMatch = pathOnly.match(/^\/leads\/(\d+)(\/.*)?$/);
  if (leadMatch) {
    const id = Number(leadMatch[1]);
    const sub = leadMatch[2] || '';
    const lead = db.leads.find((l) => l.id === id);
    if (!lead) throw new Error('Lead not found');

    if (sub === '' && method === 'GET') {
      checkPerm(currentUser, 'leads', 'view');
      return {
        lead: { ...lead, payment_summary: getCustomerPaymentSummary(db, lead.converted_customer_id) },
        activities: db.lead_activities.filter((a) => a.lead_id === id),
        attachments: db.lead_attachments.filter((a) => a.lead_id === id),
      } as T;
    }
    if (sub === '' && method === 'PATCH') {
      checkPerm(currentUser, 'leads', 'edit');
      if (body.status === 'LOST' && !body.lostReason) throw new Error('Reason is required when marking a lead as Lost');
      if (body.status) lead.status = body.status;
      if (body.lostReason !== undefined) lead.lost_reason = body.lostReason;
      if (body.nextFollowUpDate !== undefined) lead.next_follow_up_date = body.nextFollowUpDate;
      audit(db, currentUser, 'leads', 'UPDATE_LEAD', 'lead', id, { status: lead.status });
      saveDb(db);
      return lead as T;
    }
    if (sub === '/activities' && method === 'POST') {
      checkPerm(currentUser, 'leads', 'edit');
      const act = { id: nextId(db), lead_id: id, activity_type: body.activityType, summary: body.summary, outcome: body.outcome || null, follow_up_date: body.followUpDate || null, created_at: new Date().toISOString() };
      db.lead_activities.unshift(act);
      if (body.followUpDate) lead.next_follow_up_date = body.followUpDate;
      saveDb(db);
      return act as T;
    }
    if (sub === '/attachments' && method === 'POST') {
      checkPerm(currentUser, 'leads', 'edit');
      const att = { id: nextId(db), lead_id: id, file_name: body.fileName, notes: body.notes || null, created_at: new Date().toISOString() };
      db.lead_attachments.unshift(att);
      saveDb(db);
      return att as T;
    }
    if (sub === '/convert' && method === 'POST') {
      checkPerm(currentUser, 'leads', 'edit');
      if (lead.converted_customer_id) throw new Error('Lead is already converted to a customer');
      const cid = nextId(db);
      const cust = { id: cid, customer_code: `CUST-${cid}`, legal_name: lead.company_name, category: body.category || 'Industrial OEM', country: lead.country, currency: lead.currency, payment_terms: 'Net 30 Days', contact_person: lead.contact_person, email: lead.email, status: 'ACTIVE' };
      db.customers.unshift(cust);
      lead.status = 'CONVERTED';
      lead.conversion_probability = 100;
      lead.converted_customer_id = cid;
      lead.converted_customer_name = cust.legal_name;
      audit(db, currentUser, 'leads', 'CONVERT_LEAD', 'lead', id);
      saveDb(db);
      return { lead, customer: cust } as T;
    }
    if (sub === '/quotation' && method === 'POST') {
      checkPerm(currentUser, 'leads', 'create');
      if (!lead.converted_customer_id) {
        const cid = nextId(db);
        const cust = { id: cid, customer_code: `CUST-${cid}`, legal_name: lead.company_name, category: 'Prospective OEM', country: lead.country, currency: lead.currency, payment_terms: 'Net 30 Days', contact_person: lead.contact_person, email: lead.email, status: 'ACTIVE' };
        db.customers.unshift(cust);
        lead.converted_customer_id = cid;
        lead.converted_customer_name = cust.legal_name;
      }
      const qid = nextId(db);
      const qt = { id: qid, quote_number: `QT-2026-${qid}`, revision: 1, customer_id: lead.converted_customer_id, customer_name: lead.company_name, currency: lead.currency, total_amount: Number(body.quantity) * Number(body.unitPrice), valid_until: body.validUntil || null, status: 'PENDING_APPROVAL', created_by: currentUser?.id };
      db.quotations.unshift(qt);
      lead.status = 'QUOTATION_SENT';
      lead.converted_quotation_id = qid;
      lead.quote_number = qt.quote_number;
      audit(db, currentUser, 'leads', 'GENERATE_QUOTATION_FROM_LEAD', 'quotation', qid);
      saveDb(db);
      return qt as T;
    }
  }

  // TRACEABILITY
  if (pathOnly === '/traceability/dashboard') {
    checkPerm(currentUser, 'traceability', 'view');
    const total_orders = db.sales_orders.length;
    const orders_in_progress = db.sales_orders.filter((s) => ['CONFIRMED', 'IN_PRODUCTION'].includes(s.status)).length;
    const completed_orders = db.sales_orders.filter((s) => ['DISPATCHED', 'COMPLETED'].includes(s.status)).length;
    const today = new Date().toISOString().slice(0, 10);
    const delayed_orders = db.sales_orders.filter((s) => s.delivery_date < today && !['DISPATCHED', 'COMPLETED'].includes(s.status)).length;
    return {
      total_orders,
      orders_in_progress,
      completed_orders,
      delayed_orders,
      awaiting_material: db.production_orders.filter((p) => !p.material_lot_id && p.status === 'PLANNED').length,
      awaiting_qa: db.sales_orders.filter((s) => !['DISPATCHED', 'COMPLETED'].includes(s.status)).length,
      ready_for_dispatch: db.inspection_records.filter((i) => i.inspection_type === 'FINAL' && i.qa_released).length,
      partially_dispatched: 0,
      pending_delivery: db.sales_orders.filter((s) => !['DISPATCHED', 'COMPLETED'].includes(s.status)).length,
      on_time_delivery_rate: 100,
    } as T;
  }

  if (pathOnly === '/traceability/orders') {
    checkPerm(currentUser, 'traceability', 'view');
    const q = (params.get('q') || '').toLowerCase();
    const status = params.get('status');
    let rows = db.sales_orders.map((so) => {
      const ordered_qty = (so.items || []).reduce((s: number, it: any) => s + Number(it.ordered_qty), 0);
      const dispatched_qty = db.dispatches.filter((d) => d.sales_order_id === so.id).reduce((s, d) => s + Number(d.quantity_dispatched), 0);
      const product_codes = (so.items || []).map((i: any) => i.product_code).join(', ');
      const drawing_numbers = (so.items || []).map((i: any) => i.drawing_number).filter(Boolean).join(', ');
      return { ...so, ordered_qty, dispatched_qty, product_codes, drawing_numbers, ...getOrderPaymentStatus(db, so.id) };
    });
    if (q) rows = rows.filter((o) => [o.so_number, o.customer_po_number, o.customer_name, o.product_codes, o.drawing_numbers].some((v) => String(v || '').toLowerCase().includes(q)));
    if (status) rows = rows.filter((o) => o.status === status);
    return { data: rows, total: rows.length, page: 1, limit: 20 } as T;
  }

  const traceMatch = pathOnly.match(/^\/traceability\/orders\/(\d+)$/);
  if (traceMatch) {
    checkPerm(currentUser, 'traceability', 'view');
    const id = Number(traceMatch[1]);
    const so = db.sales_orders.find((s) => s.id === id);
    if (!so) throw new Error('Sales Order not found');
    const prodOrders = db.production_orders.filter((p) => p.sales_order_id === id);
    const prodIds = prodOrders.map((p) => p.id);
    const lotIds = prodOrders.map((p) => p.material_lot_id).filter(Boolean);
    return {
      salesOrder: so,
      lead: db.leads.find((l) => l.id === so.lead_id) || null,
      quotation: db.quotations.find((q) => q.id === so.quotation_id) || null,
      items: so.items || [],
      grns: db.goods_receipts.filter((g) => lotIds.includes(g.material_lot_id)),
      productionOrders: prodOrders,
      jobCards: db.job_cards.filter((j) => prodIds.includes(j.production_order_id)),
      productionEntries: db.production_entries.filter((e) => prodIds.includes(e.production_order_id)),
      inspections: db.inspection_records.filter((i) => (i.reference_type === 'PRODUCTION_ORDER' && prodIds.includes(i.reference_id)) || lotIds.includes(i.material_lot_id)),
      ncrs: db.non_conformances.filter((n) => lotIds.includes(n.material_lot_id)),
      subcontracting: db.subcontract_orders.filter((sc) => prodIds.includes(sc.production_order_id)),
      dispatches: db.dispatches.filter((d) => d.sales_order_id === id),
      invoices: db.invoices.filter((i) => i.sales_order_id === id),
      auditLogs: db.audit_logs.slice(0, 15),
    } as T;
  }

  // CRM
  if (pathOnly === '/crm/customers') {
    if (method === 'GET') { checkPerm(currentUser, 'crm', 'view'); return db.customers as T; }
    checkPerm(currentUser, 'crm', 'create');
    const c = { id: nextId(db), customer_code: body.customerCode, legal_name: body.legalName, category: body.category, country: body.country || 'India', currency: body.currency || 'INR', payment_terms: body.paymentTerms || 'Net 30 Days', status: 'ACTIVE' };
    db.customers.unshift(c);
    audit(db, currentUser, 'crm', 'CREATE_CUSTOMER', 'customer', c.id);
    saveDb(db);
    return c as T;
  }
  if (pathOnly === '/crm/rfqs') {
    if (method === 'GET') { checkPerm(currentUser, 'crm', 'view'); return db.rfqs as T; }
    checkPerm(currentUser, 'crm', 'create');
    const cust = db.customers.find((c) => c.id === body.customerId);
    const prod = db.products.find((p) => p.id === body.productId);
    const id = nextId(db);
    const r = { id, rfq_number: `RFQ-2026-${id}`, customer_id: body.customerId, customer_name: cust?.legal_name, product_id: body.productId, product_code: prod?.product_code, quantity: body.quantity, target_price: body.targetPrice, engineering_feasibility: 'PENDING', status: 'OPEN' };
    db.rfqs.unshift(r);
    saveDb(db);
    return r as T;
  }
  if (pathOnly === '/crm/quotations') {
    checkPerm(currentUser, 'crm', 'view');
    return db.quotations as T;
  }
  const qtApprove = pathOnly.match(/^\/crm\/quotations\/(\d+)\/approve$/);
  if (qtApprove && method === 'POST') {
    checkPerm(currentUser, 'crm', 'approve');
    const qt = db.quotations.find((q) => q.id === Number(qtApprove[1]));
    if (!qt) throw new Error('Quotation not found');
    if (qt.created_by === currentUser?.id && currentUser?.roleCode !== 'SUPER_ADMIN') {
      throw new Error('Maker-checker control: creator cannot approve their own quotation');
    }
    qt.status = 'APPROVED';
    audit(db, currentUser, 'crm', 'APPROVE_QUOTATION', 'quotation', qt.id);
    saveDb(db);
    return qt as T;
  }
  if (pathOnly === '/crm/sales-orders') {
    if (method === 'GET') {
      checkPerm(currentUser, 'crm', 'view');
      return db.sales_orders.map((so) => ({ ...so, ...getOrderPaymentStatus(db, so.id) })) as T;
    }
    checkPerm(currentUser, 'crm', 'create');
    const cust = db.customers.find((c) => c.id === body.customerId);
    const id = nextId(db);
    const total = (body.items || []).reduce((s: number, it: any) => s + Number(it.quantity) * Number(it.unitPrice), 0);
    const so = {
      id,
      so_number: `SO-2026-${id}`,
      customer_id: body.customerId,
      customer_name: cust?.legal_name,
      country: cust?.country || 'India',
      order_date: new Date().toISOString().slice(0, 10),
      delivery_date: body.deliveryDate,
      currency: body.currency || 'INR',
      total_amount: total,
      status: 'CONFIRMED',
      items: (body.items || []).map((it: any) => {
        const p = db.products.find((pr) => pr.id === it.productId);
        return { id: nextId(db), product_id: it.productId, product_code: p?.product_code, product_name: p?.name, drawing_number: p?.drawing_number, current_revision: p?.current_revision, ordered_qty: it.quantity, dispatched_qty: 0, unit_price: it.unitPrice, line_total: Number(it.quantity) * Number(it.unitPrice) };
      }),
    };
    db.sales_orders.unshift(so);
    audit(db, currentUser, 'crm', 'CREATE_SALES_ORDER', 'sales_order', id);
    saveDb(db);
    return so as T;
  }

  // PRODUCTS & ENGINEERING
  if (pathOnly === '/engineering/categories') return db.product_categories as T;
  if (pathOnly === '/engineering/products') {
    if (method === 'GET') { checkPerm(currentUser, 'products', 'view'); return db.products as T; }
    checkPerm(currentUser, 'products', 'create');
    const cat = db.product_categories.find((c) => c.id === body.categoryId);
    const p = { id: nextId(db), product_code: body.productCode, name: body.name, category_id: body.categoryId, category_name: cat?.name, material_grade: body.materialGrade, drawing_number: body.drawingNumber, current_revision: 'R01', standard_cost: body.standardCost || 0, selling_price: body.sellingPrice || 0, status: 'ACTIVE' };
    db.products.unshift(p);
    saveDb(db);
    return p as T;
  }
  if (pathOnly === '/engineering/boms') { checkPerm(currentUser, 'engineering', 'view'); return db.boms as T; }
  if (pathOnly === '/engineering/routings') { checkPerm(currentUser, 'engineering', 'view'); return db.routings as T; }
  if (pathOnly === '/engineering/ecrs') {
    if (method === 'GET') { checkPerm(currentUser, 'engineering', 'view'); return db.ecrs as T; }
    checkPerm(currentUser, 'engineering', 'create');
    const prod = db.products.find((p) => p.id === body.productId);
    const id = nextId(db);
    const ecr = { id, ecr_number: `ECR-2026-${id}`, product_id: body.productId, product_code: prod?.product_code, reason: body.reason, proposed_change: body.proposedChange, status: 'PENDING_REVIEW' };
    db.ecrs.unshift(ecr);
    saveDb(db);
    return ecr as T;
  }
  const ecrApprove = pathOnly.match(/^\/engineering\/ecrs\/(\d+)\/approve$/);
  if (ecrApprove && method === 'POST') {
    checkPerm(currentUser, 'engineering', 'approve');
    const ecr = db.ecrs.find((e) => e.id === Number(ecrApprove[1]));
    if (ecr) ecr.status = 'APPROVED';
    saveDb(db);
    return ecr as T;
  }

  // PURCHASE
  if (pathOnly === '/purchase/suppliers') { checkPerm(currentUser, 'purchase', 'view'); return db.suppliers as T; }
  if (pathOnly === '/purchase/requisitions') { checkPerm(currentUser, 'purchase', 'view'); return db.purchase_requisitions as T; }
  if (pathOnly === '/purchase/orders') {
    if (method === 'GET') { checkPerm(currentUser, 'purchase', 'view'); return db.purchase_orders as T; }
    checkPerm(currentUser, 'purchase', 'create');
    const sup = db.suppliers.find((s) => s.id === body.supplierId);
    const id = nextId(db);
    const total = (body.items || []).reduce((s: number, it: any) => s + Number(it.quantity) * Number(it.unitPrice), 0);
    const po = { id, po_number: `PO-2026-${id}`, supplier_id: body.supplierId, supplier_name: sup?.legal_name, currency: 'INR', total_amount: total, expected_date: body.expectedDate, status: 'PENDING_APPROVAL', created_by: currentUser?.id };
    db.purchase_orders.unshift(po);
    saveDb(db);
    return po as T;
  }
  const poApprove = pathOnly.match(/^\/purchase\/orders\/(\d+)\/approve$/);
  if (poApprove && method === 'POST') {
    checkPerm(currentUser, 'purchase', 'approve');
    const po = db.purchase_orders.find((p) => p.id === Number(poApprove[1]));
    if (!po) throw new Error('PO not found');
    if (po.created_by === currentUser?.id && currentUser?.roleCode !== 'SUPER_ADMIN') {
      throw new Error('Maker-checker control: creator cannot approve their own PO');
    }
    po.status = 'APPROVED';
    saveDb(db);
    return po as T;
  }
  if (pathOnly === '/purchase/grns') {
    if (method === 'GET') { checkPerm(currentUser, 'purchase', 'view'); return db.goods_receipts as T; }
    checkPerm(currentUser, 'purchase', 'create');
    const po = db.purchase_orders.find((p) => p.id === body.poId);
    const item = db.inventory_items.find((i) => i.id === body.inventoryItemId);
    const lid = nextId(db);
    const lotNumber = `LOT-2026-${lid}`;
    const lot = { id: lid, lot_number: lotNumber, heat_number: body.heatNumber, inventory_item_id: body.inventoryItemId, item_code: item?.item_code, item_name: item?.name, supplier_id: po?.supplier_id, supplier_name: po?.supplier_name, alloy_grade: body.alloyGrade || 'CuZn39Pb3', received_qty: body.receivedQty, available_qty: body.receivedQty, uom: item?.uom || 'KG', barcode_value: `BT-${lotNumber}-${body.heatNumber}`, qc_status: 'PENDING_QC' };
    db.material_lots.unshift(lot);
    const gid = nextId(db);
    const grn = { id: gid, grn_number: `GRN-2026-${gid}`, po_id: body.poId, po_number: po?.po_number, supplier_name: po?.supplier_name, item_name: item?.name, material_lot_id: lid, received_qty: body.receivedQty, heat_number: body.heatNumber, barcode_value: lot.barcode_value, qc_status: 'PENDING_QC' };
    db.goods_receipts.unshift(grn);
    saveDb(db);
    return grn as T;
  }

  // INVENTORY
  if (pathOnly === '/inventory/items') { checkPerm(currentUser, 'inventory', 'view'); return db.inventory_items as T; }
  if (pathOnly === '/inventory/lots') { checkPerm(currentUser, 'inventory', 'view'); return db.material_lots as T; }
  if (pathOnly === '/inventory/transactions') { checkPerm(currentUser, 'inventory', 'view'); return db.inventory_transactions as T; }
  if (pathOnly === '/inventory/issue' && method === 'POST') {
    checkPerm(currentUser, 'inventory', 'edit');
    const lot = db.material_lots.find((l) => l.id === body.materialLotId);
    if (!lot) throw new Error('Material lot not found');
    if (lot.qc_status !== 'APPROVED') throw new Error(`Material lot ${lot.heat_number} is ${lot.qc_status} and cannot be issued until QA approves it`);
    if (Number(lot.available_qty) < Number(body.quantity)) throw new Error(`Insufficient stock in lot ${lot.heat_number}`);
    lot.available_qty = Number(lot.available_qty) - Number(body.quantity);
    const item = db.inventory_items.find((i) => i.id === lot.inventory_item_id);
    if (item) item.current_stock = Number(item.current_stock) - Number(body.quantity);
    const txn = { id: nextId(db), txn_type: 'ISSUE', item_name: lot.item_name, heat_number: lot.heat_number, quantity: body.quantity, performed_by_name: currentUser?.fullName, created_at: new Date().toISOString() };
    db.inventory_transactions.unshift(txn);
    saveDb(db);
    return txn as T;
  }

  // PRODUCTION
  if (pathOnly === '/production/lookups') {
    checkPerm(currentUser, 'production', 'view');
    return { salesOrders: db.sales_orders, products: db.products, lots: db.material_lots, machines: db.machines } as T;
  }
  if (pathOnly === '/production/orders') {
    if (method === 'GET') { checkPerm(currentUser, 'production', 'view'); return db.production_orders as T; }
    checkPerm(currentUser, 'production', 'create');
    if (body.materialLotId) {
      const lot = db.material_lots.find((l) => l.id === body.materialLotId);
      if (!lot || lot.qc_status !== 'APPROVED') throw new Error('Selected material lot is not QA approved');
    }
    const id = nextId(db);
    const prod = db.products.find((p) => p.id === body.productId);
    const so = db.sales_orders.find((s) => s.id === body.salesOrderId);
    const lot = db.material_lots.find((l) => l.id === body.materialLotId);
    const po = { id, po_prod_number: `PO-PRD-2026-${id}`, sales_order_id: body.salesOrderId || null, so_number: so?.so_number, product_id: body.productId, product_code: prod?.product_code, product_name: prod?.name, planned_qty: body.plannedQty, completed_qty: 0, rejected_qty: 0, material_lot_id: body.materialLotId || null, lot_number: lot?.lot_number, heat_number: lot?.heat_number, planned_start_date: body.plannedStartDate, planned_end_date: body.plannedEndDate, status: 'PLANNED' };
    db.production_orders.unshift(po);
    db.job_cards.unshift({ id: nextId(db), job_card_number: `JC-${id}-10`, production_order_id: id, po_prod_number: po.po_prod_number, product_code: prod?.product_code, product_name: prod?.name, operation_seq: 10, process_name: 'CNC Turning', shift_code: 'SHIFT_A', target_qty: body.plannedQty, good_qty: 0, rejected_qty: 0, status: 'PENDING' });
    saveDb(db);
    return po as T;
  }
  if (pathOnly === '/production/job-cards') { checkPerm(currentUser, 'production', 'view'); return db.job_cards as T; }
  if (pathOnly === '/production/entries' && method === 'POST') {
    checkPerm(currentUser, 'production', 'create');
    const jc = db.job_cards.find((j) => j.id === body.jobCardId);
    if (!jc) throw new Error('Job card not found');
    jc.good_qty = Number(jc.good_qty) + Number(body.goodQty || 0);
    jc.rejected_qty = Number(jc.rejected_qty) + Number(body.rejectedQty || 0);
    jc.status = jc.good_qty >= jc.target_qty ? 'COMPLETED' : 'RUNNING';
    const po = db.production_orders.find((p) => p.id === jc.production_order_id);
    if (po) {
      po.completed_qty = Number(po.completed_qty) + Number(body.goodQty || 0);
      po.rejected_qty = Number(po.rejected_qty) + Number(body.rejectedQty || 0);
      po.status = 'IN_PROGRESS';
    }
    const ent = { id: nextId(db), ...body, recorded_at: new Date().toISOString() };
    db.production_entries.unshift(ent);
    saveDb(db);
    return ent as T;
  }

  // MACHINES
  if (pathOnly === '/machines') { checkPerm(currentUser, 'machines', 'view'); return db.machines as T; }
  const mcStatus = pathOnly.match(/^\/machines\/(\d+)\/status$/);
  if (mcStatus && method === 'PATCH') {
    checkPerm(currentUser, 'machines', 'edit');
    const m = db.machines.find((x) => x.id === Number(mcStatus[1]));
    if (m) m.status = body.status;
    saveDb(db);
    return m as T;
  }
  if (pathOnly === '/machines/maintenance') {
    if (method === 'GET') { checkPerm(currentUser, 'machines', 'view'); return db.machine_maintenance as T; }
    checkPerm(currentUser, 'machines', 'create');
    const m = db.machines.find((x) => x.id === body.machineId);
    const mm = { id: nextId(db), ...body, machine_code: m?.machine_code, machine_name: m?.name, status: 'SCHEDULED' };
    db.machine_maintenance.unshift(mm);
    saveDb(db);
    return mm as T;
  }

  // QUALITY
  if (pathOnly === '/quality/inspections') {
    if (method === 'GET') { checkPerm(currentUser, 'quality', 'view'); return db.inspection_records as T; }
    checkPerm(currentUser, 'quality', 'create');
    const id = nextId(db);
    const qa_released = body.result === 'PASSED';
    const lot = db.material_lots.find((l) => l.id === body.materialLotId);
    const ins = { id, inspection_number: `INS-2026-${id}`, ...body, heat_number: lot?.heat_number, qa_released, inspector_name: currentUser?.fullName, inspected_at: new Date().toISOString() };
    db.inspection_records.unshift(ins);
    if (body.inspectionType === 'INCOMING' && lot) {
      lot.qc_status = qa_released ? 'APPROVED' : body.result;
    }
    if (body.inspectionType === 'FINAL' && body.referenceType === 'PRODUCTION_ORDER' && qa_released) {
      const po = db.production_orders.find((p) => p.id === body.referenceId);
      if (po) po.status = 'COMPLETED';
    }
    saveDb(db);
    return ins as T;
  }
  if (pathOnly === '/quality/ncrs') {
    if (method === 'GET') { checkPerm(currentUser, 'quality', 'view'); return db.non_conformances as T; }
    checkPerm(currentUser, 'quality', 'create');
    const id = nextId(db);
    const lot = db.material_lots.find((l) => l.id === body.materialLotId);
    const ncr = { id, ncr_number: `NCR-2026-${id}`, ...body, heat_number: lot?.heat_number, status: 'OPEN' };
    db.non_conformances.unshift(ncr);
    saveDb(db);
    return ncr as T;
  }
  if (pathOnly === '/quality/calibration') { checkPerm(currentUser, 'quality', 'view'); return db.calibration_gauges as T; }
  const qTrace = pathOnly.match(/^\/quality\/traceability\/(.+)$/);
  if (qTrace) {
    checkPerm(currentUser, 'quality', 'view');
    const h = decodeURIComponent(qTrace[1]).toLowerCase();
    const lots = db.material_lots.filter((l) => l.heat_number.toLowerCase().includes(h) || l.lot_number.toLowerCase().includes(h));
    const lotIds = lots.map((l) => l.id);
    return {
      lots,
      productionOrders: db.production_orders.filter((p) => lotIds.includes(p.material_lot_id)),
      inspections: db.inspection_records.filter((i) => lotIds.includes(i.material_lot_id)),
      dispatches: db.dispatches.filter((d) => lotIds.includes(d.material_lot_id)),
    } as T;
  }

  // SUBCONTRACTING
  if (pathOnly === '/subcontracting/lookups') {
    checkPerm(currentUser, 'subcontracting', 'view');
    return { suppliers: db.suppliers, products: db.products } as T;
  }
  if (pathOnly === '/subcontracting') {
    if (method === 'GET') { checkPerm(currentUser, 'subcontracting', 'view'); return db.subcontract_orders as T; }
    checkPerm(currentUser, 'subcontracting', 'create');
    const id = nextId(db);
    const sup = db.suppliers.find((s) => s.id === body.supplierId);
    const prod = db.products.find((p) => p.id === body.productId);
    const sc = { id, challan_number: `SC-2026-${id}`, ...body, vendor_name: sup?.legal_name, product_code: prod?.product_code, qty_received: 0, qty_rejected: 0, status: 'SENT' };
    db.subcontract_orders.unshift(sc);
    saveDb(db);
    return sc as T;
  }
  const scRec = pathOnly.match(/^\/subcontracting\/(\d+)\/receive$/);
  if (scRec && method === 'POST') {
    checkPerm(currentUser, 'subcontracting', 'edit');
    const sc = db.subcontract_orders.find((s) => s.id === Number(scRec[1]));
    if (sc) {
      sc.qty_received += Number(body.qtyReceived || 0);
      sc.status = sc.qty_received >= sc.qty_sent ? 'RECEIVED_QC_PENDING' : 'PARTIAL_RECEIVED';
    }
    saveDb(db);
    return sc as T;
  }

  // HR
  if (pathOnly === '/hr/employees') {
    if (method === 'GET') { checkPerm(currentUser, 'hr', 'view'); return db.employees as T; }
    checkPerm(currentUser, 'hr', 'create');
    const dept = db.departments.find((d) => d.id === body.departmentId);
    const emp = { id: nextId(db), employee_code: body.employeeCode, full_name: body.fullName, department_id: body.departmentId, department_name: dept?.name, designation: body.designation, shift_pattern: body.shiftPattern, skills: body.skills, safety_training_status: 'COMPLETED', status: 'ACTIVE' };
    db.employees.unshift(emp);
    saveDb(db);
    return emp as T;
  }

  // FINANCE
  if (pathOnly === '/finance/invoices') { checkPerm(currentUser, 'finance', 'view'); return db.invoices as T; }
  if (pathOnly === '/finance/payments') {
    if (method === 'GET') { checkPerm(currentUser, 'finance', 'view'); return db.payments as T; }
    checkPerm(currentUser, 'finance', 'create');
    const inv = db.invoices.find((i) => i.id === body.invoiceId);
    if (!inv) throw new Error('Invoice not found');
    inv.paid_amount = Number(inv.paid_amount) + Number(body.amount);
    inv.status = inv.paid_amount >= inv.total_amount ? 'PAID' : 'PARTIAL';
    const pmt = { id: nextId(db), payment_number: `PMT-2026-${nextId(db)}`, invoice_id: inv.id, invoice_number: inv.invoice_number, amount: body.amount, payment_mode: body.paymentMode || 'NEFT/RTGS', reference_no: body.referenceNo, payment_date: new Date().toISOString().slice(0, 10) };
    db.payments.unshift(pmt);
    saveDb(db);
    return pmt as T;
  }

  // DISPATCH
  if (pathOnly === '/dispatch/lookups') {
    checkPerm(currentUser, 'dispatch', 'view');
    const productionOrders = db.production_orders.map((po) => ({
      ...po,
      qa_released: db.inspection_records.some(
        (i) => i.reference_type === 'PRODUCTION_ORDER' && i.reference_id === po.id && i.inspection_type === 'FINAL' && i.qa_released,
      ),
    }));
    return { salesOrders: db.sales_orders, productionOrders, materialLots: db.material_lots } as T;
  }
  if (pathOnly === '/dispatch') {
    if (method === 'GET') { checkPerm(currentUser, 'dispatch', 'view'); return db.dispatches as T; }
    checkPerm(currentUser, 'dispatch', 'create');
    if (body.productionOrderId) {
      const qaPass = db.inspection_records.find((i) => i.reference_type === 'PRODUCTION_ORDER' && i.reference_id === body.productionOrderId && i.inspection_type === 'FINAL' && i.qa_released);
      if (!qaPass) {
        throw new Error('QA Release Gate: Finished-goods lot cannot be dispatched until Final QA inspection is passed and released by authorized QA.');
      }
    }
    const so = db.sales_orders.find((s) => s.id === body.salesOrderId);
    const lot = db.material_lots.find((l) => l.id === body.materialLotId);
    const id = nextId(db);
    const disp = { id, dispatch_number: `DSP-2026-${id}`, packing_list_number: `PKL-2026-${id}`, sales_order_id: body.salesOrderId, so_number: so?.so_number, customer_name: so?.customer_name, heat_number: lot?.heat_number, quantity_dispatched: body.quantityDispatched, export_country: body.exportCountry || 'India', status: 'DISPATCHED' };
    db.dispatches.unshift(disp);
    if (so) so.status = 'DISPATCHED';
    saveDb(db);
    return disp as T;
  }

  // REPORTS
  if (pathOnly === '/reports/summary') {
    checkPerm(currentUser, 'reports', 'view');
    return {
      salesByCustomer: db.customers.map((c) => {
        const ords = db.sales_orders.filter((s) => s.customer_id === c.id);
        return { legal_name: c.legal_name, country: c.country, currency: c.currency, orders: ords.length, total_value: ords.reduce((s, o) => s + Number(o.total_amount), 0) };
      }),
      prodEfficiency: db.production_orders,
      inventoryVal: db.inventory_items.map((i) => ({ category: i.category, sku_count: 1, total_qty: i.current_stock, total_value: Number(i.current_stock) * Number(i.unit_cost) })),
    } as T;
  }

  // ADMIN
  if (pathOnly === '/admin/users') {
    if (method === 'GET') { checkPerm(currentUser, 'admin', 'view'); return db.users as T; }
    checkPerm(currentUser, 'admin', 'create');
    const role = db.roles.find((r) => r.id === body.roleId);
    const dept = db.departments.find((d) => d.id === body.departmentId);
    const u = { id: nextId(db), username: body.username, email: body.email, full_name: body.fullName, role_id: body.roleId, role_code: role?.code, role_name: role?.name, department_id: body.departmentId, department_name: dept?.name, is_active: true, created_at: new Date().toISOString() };
    db.users.unshift(u);
    saveDb(db);
    return u as T;
  }
  const userStatus = pathOnly.match(/^\/admin\/users\/(\d+)\/status$/);
  if (userStatus && method === 'PATCH') {
    checkPerm(currentUser, 'admin', 'edit');
    const u = db.users.find((x) => x.id === Number(userStatus[1]));
    if (u) u.is_active = Boolean(body.isActive);
    saveDb(db);
    return u as T;
  }
  if (pathOnly === '/admin/roles') { checkPerm(currentUser, 'admin', 'view'); return db.roles as T; }
  if (pathOnly === '/admin/departments') return db.departments as T;
  if (pathOnly === '/admin/audit-logs') { checkPerm(currentUser, 'admin', 'view'); return db.audit_logs as T; }
  if (pathOnly === '/admin/login-history') { checkPerm(currentUser, 'admin', 'view'); return db.login_history as T; }

  throw new Error(`Endpoint not found: ${method} ${pathOnly}`);
}
