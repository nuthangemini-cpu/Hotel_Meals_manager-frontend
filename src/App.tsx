import React, { useEffect } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { HotelProvider, useHotel } from './context/HotelContext';
import { LoginScreen, SessionExpiredOverlay } from './components/auth/AuthScreens';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { DashboardModule } from './components/dashboard/DashboardModule';
import { BillingModule } from './components/billing/BillingModule';
import { ExpensesModule } from './components/expenses/ExpensesModule';
import { InvoicesModule } from './components/invoices/InvoicesModule';
import { StaffModule } from './components/staff/StaffModule';
import { SuppliersModule } from './components/suppliers/SuppliersModule';
import { OverviewAndReportsModule } from './components/reports/OverviewAndReportsModule';
import { ForecastModule } from './components/forecast/ForecastModule';
import { AuditTrailModule } from './components/audit/AuditTrailModule';
import { SettingsModule } from './components/settings/SettingsModule';
import { NotificationToastContainer } from './components/common/CommonWidgets';

class ModuleErrorBoundary extends React.Component<
  { children: React.ReactNode; resetKey: string; onRecover: () => void },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode; resetKey: string; onRecover: () => void }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error?.message || 'Unexpected rendering error' };
  }

  componentDidUpdate(prevProps: { resetKey: string }) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false, message: '' });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="bg-white border border-[#DCE7E3] rounded-2xl p-8 text-center space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#E16D65]">
            Module Render Error
          </p>
          <h3 className="font-display text-lg font-bold text-[#172B3A]">
            Unable to display this module
          </h3>
          <p className="text-sm text-[#7B8790]">{this.state.message}</p>
          <button
            type="button"
            onClick={() => {
              this.setState({ hasError: false, message: '' });
              this.props.onRecover();
            }}
            className="inline-flex items-center justify-center px-4 py-2 rounded-xl bg-[#168C78] text-white text-sm font-semibold hover:bg-[#127564] cursor-pointer"
          >
            Return to Dashboard
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function NotFoundPage({ onBack }: { onBack: () => void }) {
  return (
    <div className="min-h-screen bg-[#F5F9F8] flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white border border-[#DCE7E3] rounded-2xl p-8 text-center shadow-sm space-y-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#168C78]">404 · Page Not Found</p>
        <h1 className="font-display text-2xl font-bold text-[#172B3A]">Route does not exist</h1>
        <p className="text-sm text-[#7B8790]">
          The requested page was not found in Hotel Meals Manager.
        </p>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#168C78] text-white text-sm font-semibold hover:bg-[#127564] transition-colors cursor-pointer"
        >
          Return to Application
        </button>
      </div>
    </div>
  );
}

const MODULE_PAGE_TITLES: Record<string, string> = {
  dashboard: 'Dashboard',
  billing: 'POS Billing',
  overview: 'Business Overview',
  expenses: 'Expenses',
  invoices: 'Supplier Invoices',
  staff: 'Staff & Payroll',
  suppliers: 'Suppliers',
  reports: 'Reports',
  forecast: '7-Day Forecast',
  audit: 'Audit Trail',
  settings: 'Settings',
};

function AppShell() {
  const { isAuthenticated, isLoading, isSessionExpired, isNotFoundRoute, activeModule, setActiveModule, role } =
    useHotel();

  useEffect(() => {
    if (isNotFoundRoute) {
      document.title = 'Page Not Found | DineDesk – Hotel Meals Manager';
    } else if (!isAuthenticated) {
      document.title = 'DineDesk | Hotel Meals Manager – Restaurant POS & Operations Management';
    } else {
      const roleLabel = role === 'owner' ? 'Owner' : 'Staff';
      const moduleLabel = MODULE_PAGE_TITLES[activeModule] || 'Workspace';
      document.title = `${moduleLabel} (${roleLabel}) | DineDesk – Hotel Meals Manager`;
    }
  }, [isAuthenticated, isNotFoundRoute, activeModule, role]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F5F9F8] flex items-center justify-center p-6">
        <div className="text-center space-y-3">
          <div className="w-9 h-9 rounded-full border-2 border-[#168C78] border-t-transparent animate-spin mx-auto" />
          <p className="text-sm font-medium text-[#263746]">Connecting to Hotel Meals Manager...</p>
        </div>
      </div>
    );
  }

  if (isNotFoundRoute) {
    return (
      <>
        <NotFoundPage
          onBack={() => {
            if (isAuthenticated && role) {
              setActiveModule('dashboard');
            } else {
              window.history.pushState(null, '', '/login');
              window.dispatchEvent(new PopStateEvent('popstate'));
            }
          }}
        />
        <NotificationToastContainer />
      </>
    );
  }

  if (!isAuthenticated) {
    return (
      <>
        <LoginScreen />
        <NotificationToastContainer />
      </>
    );
  }

  const renderModule = () => {
    switch (activeModule) {
      case 'dashboard':
        return <DashboardModule />;
      case 'billing':
        return <BillingModule />;
      case 'overview':
        return role === 'owner' ? <OverviewAndReportsModule mode="overview" /> : <DashboardModule />;
      case 'expenses':
        return <ExpensesModule />;
      case 'invoices':
        return <InvoicesModule />;
      case 'staff':
        return <StaffModule />;
      case 'suppliers':
        return <SuppliersModule />;
      case 'reports':
        return role === 'owner' ? <OverviewAndReportsModule mode="reports" /> : <DashboardModule />;
      case 'forecast':
        return role === 'owner' ? <ForecastModule /> : <DashboardModule />;
      case 'audit':
        return role === 'owner' ? <AuditTrailModule /> : <DashboardModule />;
      case 'settings':
        return role === 'owner' ? <SettingsModule /> : <DashboardModule />;
      default:
        return <DashboardModule />;
    }
  };

  return (
    <>
      <DashboardLayout>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeModule}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
          >
            <ModuleErrorBoundary
              resetKey={activeModule}
              onRecover={() => setActiveModule('dashboard')}
            >
              {renderModule()}
            </ModuleErrorBoundary>
          </motion.div>
        </AnimatePresence>
      </DashboardLayout>

      {isSessionExpired && <SessionExpiredOverlay />}
      <NotificationToastContainer />
    </>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <HotelProvider>
        <AppShell />
      </HotelProvider>
    </MotionConfig>
  );
}
