import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import MainLayout from './layouts/MainLayout';
import DashboardPage from './pages/DashboardPage';
import RouteCostSheetPage from './pages/RouteCostSheetPage';
import FeesProfitSheetPage from './pages/FeesProfitSheetPage';
import FeeChartPrintPage from './pages/FeeChartPrintPage';
import StudentsPage from './pages/StudentsPage';
import VehiclesPage from './pages/VehiclesPage';
import RoutesPage from './pages/RoutesPage';
import StaffPage from './pages/StaffPage';
import CalculatorsPage from './pages/CalculatorsPage';
import FeesPage from './pages/FeesPage';
import TripsPage from './pages/TripsPage';
import FuelMaintenancePage from './pages/FuelMaintenancePage';
import BillingPage from './pages/BillingPage';
import ComplaintsPage from './pages/ComplaintsPage';
import ReportsPage from './pages/ReportsPage';
import SettingsPage from './pages/SettingsPage';
import SetupStatusPage from './pages/SetupStatusPage';
import AuthPage from './pages/AuthPage';

function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/auth" element={<AuthPage />} />

            <Route element={<MainLayout />}>
              {/* PDF Architecture: Sheets & Tools */}
              <Route path="/" element={<DashboardPage />} />
              <Route path="/route-cost" element={<RouteCostSheetPage />} />
              <Route path="/fees-profit" element={<FeesProfitSheetPage />} />
              <Route path="/fee-chart" element={<FeeChartPrintPage />} />

              {/* 6 Kits from PDF */}
              <Route path="/fees" element={<FeesPage />} />
              <Route path="/trips" element={<TripsPage />} />
              <Route path="/fuel-maintenance" element={<FuelMaintenancePage />} />
              <Route path="/staff" element={<StaffPage />} />
              <Route path="/billing" element={<BillingPage />} />
              <Route path="/complaints" element={<ComplaintsPage />} />

              {/* Masters & Tools */}
              <Route path="/students" element={<StudentsPage />} />
              <Route path="/vehicles" element={<VehiclesPage />} />
              <Route path="/routes" element={<RoutesPage />} />
              <Route path="/calculators" element={<CalculatorsPage />} />
              <Route path="/reports" element={<ReportsPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/system-health" element={<SetupStatusPage />} />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
}

export default App;
