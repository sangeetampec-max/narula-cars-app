import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, Phone, Search, Heart, MapPin } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { useShortlist } from '../context/ShortlistContext';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [headerQuery, setHeaderQuery] = useState('');
  const { settings } = useSettings();
  const { count, setDrawerOpen } = useShortlist();
  const navigate = useNavigate();

  const prefetchCars = () => {
    import('../pages/CarsPage').catch(() => {});
  };

  const handleHeaderSearch = (e) => {
    e.preventDefault();
    const q = headerQuery.trim();
    navigate(q ? `/cars?search=${encodeURIComponent(q)}` : '/cars');
    setMenuOpen(false);
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm transition-colors ${
      isActive ? 'font-semibold text-neutral-900' : 'font-medium text-neutral-600 hover:text-orange-600'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200/90 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-5">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <img
              src={settings.logo || '/narula-cars-logo.jpg'}
              alt={settings.businessName || 'NARULA CARS'}
              width="64"
              height="36"
              className="h-9 w-16 rounded-md object-cover shadow-sm"
            />
            <div className="leading-tight">
              <span className="block text-sm font-bold tracking-tight text-neutral-900">
                {settings.businessName || 'NARULA CARS'}
              </span>
              <span className="hidden items-center gap-1 text-[10px] font-medium text-neutral-400 sm:flex">
                <MapPin className="h-2.5 w-2.5 text-orange-600" />
                Karol Bagh, New Delhi
              </span>
            </div>
          </Link>

          <form
            onSubmit={handleHeaderSearch}
            className="relative hidden w-64 lg:block xl:w-72"
          >
            <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-neutral-400" />
            <input
              type="text"
              value={headerQuery}
              onChange={(e) => setHeaderQuery(e.target.value)}
              placeholder="Search Creta, Thar, Swift..."
              aria-label="Search cars"
              className="w-full rounded-full border border-neutral-200 bg-[#FAFAFA] py-2 pl-9 pr-4 text-xs text-neutral-900 outline-none transition focus:border-orange-500 focus:bg-white"
            />
          </form>
        </div>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary Navigation">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink
            to="/cars"
            onMouseEnter={prefetchCars}
            onFocus={prefetchCars}
            className={navLinkClass}
          >
            Buy Cars
          </NavLink>
          <NavLink to="/about" className={navLinkClass}>
            About
          </NavLink>
          <NavLink to="/contact" className={navLinkClass}>
            Contact
          </NavLink>
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open shortlisted cars"
            className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-xs font-semibold text-neutral-800 transition hover:border-orange-500 hover:text-orange-600"
          >
            <Heart
              className={`h-3.5 w-3.5 ${
                count > 0 ? 'fill-orange-600 text-orange-600' : 'text-neutral-500'
              }`}
            />
            <span>Shortlisted</span>
            {count > 0 && (
              <span className="rounded-full bg-orange-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                {count}
              </span>
            )}
          </button>

          <a
            href={`tel:${settings.phone}`}
            className="inline-flex items-center gap-1.5 rounded-full bg-neutral-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-orange-600"
          >
            <Phone className="h-3.5 w-3.5" />
            <span>{settings.phone}</span>
          </a>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Shortlisted cars"
            className="relative inline-flex items-center justify-center rounded-lg border border-neutral-200 p-2 text-neutral-700"
          >
            <Heart
              className={`h-4 w-4 ${
                count > 0 ? 'fill-orange-600 text-orange-600' : 'text-neutral-600'
              }`}
            />
            {count > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-orange-600 text-[9px] font-bold text-white">
                {count}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex items-center justify-center rounded-lg border border-neutral-200 p-2 text-neutral-700"
            aria-label="Toggle Menu"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="border-t border-neutral-200 bg-white px-4 py-4 md:hidden">
          <form onSubmit={handleHeaderSearch} className="relative mb-3">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-neutral-400" />
            <input
              type="text"
              value={headerQuery}
              onChange={(e) => setHeaderQuery(e.target.value)}
              placeholder="Search brand, model, or budget..."
              aria-label="Mobile search cars"
              className="w-full rounded-lg border border-neutral-200 bg-[#FAFAFA] py-2 pl-9 pr-3 text-xs outline-none focus:border-orange-500"
            />
          </form>

          <nav className="flex flex-col gap-3">
            <NavLink to="/" end className={navLinkClass} onClick={() => setMenuOpen(false)}>
              Home
            </NavLink>
            <NavLink to="/cars" className={navLinkClass} onClick={() => setMenuOpen(false)}>
              Buy Cars
            </NavLink>
            <NavLink to="/about" className={navLinkClass} onClick={() => setMenuOpen(false)}>
              About
            </NavLink>
            <NavLink to="/contact" className={navLinkClass} onClick={() => setMenuOpen(false)}>
              Contact
            </NavLink>
            <div className="mt-2 border-t border-neutral-100 pt-3">
              <a
                href={`tel:${settings.phone}`}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-neutral-900 px-3 py-2.5 text-sm font-medium text-white"
              >
                <Phone className="h-4 w-4 text-orange-400" />
                Call {settings.phone}
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
