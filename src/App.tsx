import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Layout } from './components/Layout';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { LeadsPage } from './pages/LeadsPage';
import { OrderTraceabilityPage } from './pages/OrderTraceabilityPage';
import { CrmPage } from './pages/CrmPage';
import { ProductsPage } from './pages/ProductsPage';
import { EngineeringPage } from './pages/EngineeringPage';
import { PurchasePage } from './pages/PurchasePage';
import { InventoryPage } from './pages/InventoryPage';
import { ProductionPage } from './pages/ProductionPage';
import { MachinesPage } from './pages/MachinesPage';
import { QualityPage } from './pages/QualityPage';
import { SubcontractingPage } from './pages/SubcontractingPage';
import { HrPage } from './pages/HrPage';
import { FinancePage } from './pages/FinancePage';
import { DispatchPage } from './pages/DispatchPage';
import { ReportsPage } from './pages/ReportsPage';
import { AdminPage } from './pages/AdminPage';
import { SettingsPage } from './pages/SettingsPage';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { token } = useAuth();
  if (!token) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route index element={<DashboardPage />} />
            <Route path="leads" element={<LeadsPage />} />
            <Route path="crm" element={<CrmPage />} />
            <Route path="traceability" element={<OrderTraceabilityPage />} />
            <Route path="products" element={<ProductsPage />} />
            <Route path="engineering" element={<EngineeringPage />} />
            <Route path="purchase" element={<PurchasePage />} />
            <Route path="inventory" element={<InventoryPage />} />
            <Route path="production" element={<ProductionPage />} />
            <Route path="machines" element={<MachinesPage />} />
            <Route path="quality" element={<QualityPage />} />
            <Route path="subcontracting" element={<SubcontractingPage />} />
            <Route path="hr" element={<HrPage />} />
            <Route path="finance" element={<FinancePage />} />
            <Route path="dispatch" element={<DispatchPage />} />
            <Route path="reports" element={<ReportsPage />} />
            <Route path="admin" element={<AdminPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
