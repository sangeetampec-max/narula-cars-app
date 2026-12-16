import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Car,
  PlusCircle,
  MessageSquareText,
  FileCheck2,
  Users,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import SEO from '../components/SEO';

export default function AdminLayout() {
  const { user, logout, isOwner, canManageInventory } = useAuth();
  const { settings } = useSettings();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/owner/login');
  };

  const navItems = [
    { to: '/owner/dashboard', label: 'Overview', icon: LayoutDashboard, show: true },
    { to: '/owner/inventory', label: 'Manage Cars', icon: Car, show: true },
    { to: '/owner/cars/new', label: 'Add New Car', icon: PlusCircle, show: canManageInventory },
    { to: '/owner/enquiries', label: 'Enquiries', icon: MessageSquareText, show: true },
    { to: '/owner/rto', label: 'RTO Management', icon: FileCheck2, show: canManageInventory },
    { to: '/owner/employees', label: 'Employees', icon: Users, show: isOwner },
    { to: '/owner/settings', label: 'Settings', icon: Settings, show: isOwner },
  ].filter((item) => item.show);

  const linkClass = ({ isActive }) =>
    `flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium transition ${
      isActive
        ? 'bg-neutral-900 text-white'
        : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900'
    }`;

  return (
    <div className="flex min-h-screen bg-[#FAFAFA] text-neutral-900">
      <SEO title="Owner Portal" description="Private business management portal." noindex />
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/25 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Minimal Light Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-60 flex-col border-r border-neutral-200 bg-white transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-3.5">
          <Link to="/owner/dashboard" className="flex items-center gap-2.5">
            <img
              src={settings.logo || '/narula-cars-logo.jpg'}
              alt="Logo"
              className="h-8 w-14 rounded-md object-cover"
            />
            <div>
              <p className="text-xs font-bold tracking-tight text-neutral-900">
                {settings.businessName || 'NARULACARS'}
              </p>
              <p className="text-[10px] font-medium uppercase tracking-widest text-neutral-400">
                Owner Portal
              </p>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="text-neutral-400 hover:text-neutral-900 lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={linkClass}
                onClick={() => setSidebarOpen(false)}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-neutral-200 p-3.5">
          <div className="mb-3 rounded-lg border border-neutral-200 bg-[#FAFAFA] px-3 py-2">
            <p className="text-xs font-semibold text-neutral-900">{user?.name}</p>
            <p className="text-[11px] capitalize text-neutral-500">{user?.role}</p>
          </div>
          <div className="flex flex-col gap-1.5">
            <Link
              to="/"
              target="_blank"
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 hover:border-neutral-900"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Public Website
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Canvas */}
      <div className="flex flex-1 flex-col overflow-x-hidden">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-neutral-200 bg-white/95 px-4 py-3 backdrop-blur sm:px-6">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 px-2.5 py-1.5 text-xs font-medium text-neutral-700 lg:hidden"
          >
            <Menu className="h-4 w-4" />
            Menu
          </button>
          <p className="hidden text-xs text-neutral-400 lg:block">
            {settings.businessName || 'NARULACARS'} Business Management
          </p>
          {canManageInventory && (
            <Link
              to="/owner/cars/new"
              className="inline-flex items-center gap-1.5 rounded-lg bg-neutral-900 px-3.5 py-1.5 text-xs font-medium text-white transition hover:bg-orange-600"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              Add New Car
            </Link>
          )}
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
