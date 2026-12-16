import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { SettingsProvider } from './context/SettingsContext';
import { ShortlistProvider } from './context/ShortlistContext';
import PublicLayout from './layouts/PublicLayout';
import ProtectedRoute from './components/ProtectedRoute';
import ScrollToTop from './components/ScrollToTop';
import RouteErrorBoundary from './components/RouteErrorBoundary';

// Eagerly load HomePage for fastest initial LCP, lazy-load secondary & admin routes
import HomePage from './pages/HomePage';

const CarsPage = lazy(() => import('./pages/CarsPage'));
const CarDetailsPage = lazy(() => import('./pages/CarDetailsPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

const AdminLayout = lazy(() => import('./layouts/AdminLayout'));
const AdminLoginPage = lazy(() => import('./admin/AdminLoginPage'));
const DashboardOverviewPage = lazy(() => import('./admin/DashboardOverviewPage'));
const InventoryPage = lazy(() => import('./admin/InventoryPage'));
const CarFormPage = lazy(() => import('./admin/CarFormPage'));
const RtoManagementPage = lazy(() => import('./admin/RtoManagementPage'));
const EnquiriesPage = lazy(() => import('./admin/EnquiriesPage'));
const EmployeesPage = lazy(() => import('./admin/EmployeesPage'));
const SettingsPage = lazy(() => import('./admin/SettingsPage'));

function PageLoader() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="h-8 w-48 animate-pulse rounded-lg bg-neutral-200" />
      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((n) => (
          <div key={n} className="h-72 animate-pulse rounded-xl bg-neutral-200" />
        ))}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <SettingsProvider>
        <ShortlistProvider>
          <AuthProvider>
            <RouteErrorBoundary>
              <Suspense fallback={<PageLoader />}>
                <Routes>
                  {/* Public Customer Website */}
                  <Route element={<PublicLayout />}>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/cars" element={<CarsPage />} />
                    <Route path="/cars/:id" element={<CarDetailsPage />} />
                    <Route path="/about" element={<AboutPage />} />
                    <Route path="/contact" element={<ContactPage />} />
                    <Route path="*" element={<NotFoundPage />} />
                  </Route>

                  {/* Owner & Staff Auth (Direct / Private Access Only) */}
                  <Route path="/owner/login" element={<AdminLoginPage />} />
                  <Route path="/partner-login" element={<Navigate to="/owner/login" replace />} />
                  <Route path="/admin/login" element={<Navigate to="/owner/login" replace />} />

                  {/* Protected Owner / Manager / Staff Dashboard */}
                  <Route element={<ProtectedRoute allowedRoles={['owner', 'manager', 'staff']} />}>
                    <Route path="/owner" element={<AdminLayout />}>
                      <Route index element={<Navigate to="/owner/dashboard" replace />} />
                      <Route path="dashboard" element={<DashboardOverviewPage />} />
                      <Route path="inventory" element={<InventoryPage />} />
                      <Route path="enquiries" element={<EnquiriesPage />} />

                      <Route element={<ProtectedRoute allowedRoles={['owner', 'manager']} />}>
                        <Route path="cars/new" element={<CarFormPage />} />
                        <Route path="cars/:id/edit" element={<CarFormPage />} />
                        <Route path="rto" element={<RtoManagementPage />} />
                      </Route>

                      <Route element={<ProtectedRoute allowedRoles={['owner']} />}>
                        <Route path="employees" element={<EmployeesPage />} />
                        <Route path="settings" element={<SettingsPage />} />
                      </Route>
                    </Route>
                  </Route>

                  {/* Legacy /admin redirects */}
                  <Route path="/admin" element={<Navigate to="/owner/dashboard" replace />} />
                  <Route path="/admin/*" element={<Navigate to="/owner/dashboard" replace />} />
                </Routes>
              </Suspense>
            </RouteErrorBoundary>
          </AuthProvider>
        </ShortlistProvider>
      </SettingsProvider>
    </BrowserRouter>
  );
}
