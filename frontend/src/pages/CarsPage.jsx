import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  X,
  Car,
  SlidersHorizontal,
  Landmark,
  Repeat,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import useDebounce from '../hooks/useDebounce';
import { useSettings } from '../context/SettingsContext';
import { buildWhatsAppUrl, formatLakh } from '../utils/formatters';
import CarCard from '../components/CarCard';
import SEO from '../components/SEO';

const PRICE_PRESETS = [
  { label: 'All Budgets', min: '', max: '' },
  { label: 'Under ₹5L', min: '', max: '500000' },
  { label: '₹5L – ₹10L', min: '500000', max: '1000000' },
  { label: '₹10L – ₹15L', min: '1000000', max: '1500000' },
  { label: '₹15L – ₹25L', min: '1500000', max: '2500000' },
  { label: '₹25L+', min: '2500000', max: '' },
];

export default function CarsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { settings } = useSettings();

  const [cars, setCars] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 25, totalPages: 1 });
  const [filterOptions, setFilterOptions] = useState({
    brands: [],
    years: [],
    fuelTypes: ['Petrol', 'Diesel', 'CNG', 'Electric', 'Hybrid'],
    transmissions: ['Manual', 'Automatic'],
    rtoCodes: [],
  });
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');
  const [reloadNonce, setReloadNonce] = useState(0);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    brand: searchParams.get('brand') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    year: searchParams.get('year') || '',
    fuelType: searchParams.get('fuelType') || '',
    transmission: searchParams.get('transmission') || '',
    rtoCode: searchParams.get('rtoCode') || '',
    priceNegotiable: searchParams.get('priceNegotiable') || '',
    sort: searchParams.get('sort') || 'newest',
    page: Number(searchParams.get('page')) || 1,
  });

  const debouncedSearch = useDebounce(filters.search, 300);
  const debouncedMinPrice = useDebounce(filters.minPrice, 300);
  const debouncedMaxPrice = useDebounce(filters.maxPrice, 300);

  const effectiveFilters = useMemo(
    () => ({
      search: debouncedSearch,
      brand: filters.brand,
      minPrice: debouncedMinPrice,
      maxPrice: debouncedMaxPrice,
      year: filters.year,
      fuelType: filters.fuelType,
      transmission: filters.transmission,
      rtoCode: filters.rtoCode,
      priceNegotiable: filters.priceNegotiable,
      sort: filters.sort,
      page: filters.page,
    }),
    [
      debouncedSearch,
      filters.brand,
      debouncedMinPrice,
      debouncedMaxPrice,
      filters.year,
      filters.fuelType,
      filters.transmission,
      filters.rtoCode,
      filters.priceNegotiable,
      filters.sort,
      filters.page,
    ]
  );

  useEffect(() => {
    const controller = new AbortController();

    async function fetchCars() {
      setLoading(true);
      setFetchError('');
      try {
        const params = { limit: 25, ...effectiveFilters };
        Object.keys(params).forEach((k) => {
          if (params[k] === '' || params[k] === null || params[k] === undefined) {
            delete params[k];
          }
        });
        const { data } = await api.get('/cars', { params, signal: controller.signal });
        setCars(data.cars || []);
        setPagination(data.pagination || { total: 0, page: 1, limit: 25, totalPages: 1 });
        if (data.filters) {
          setFilterOptions((prev) => ({
            ...prev,
            ...data.filters,
          }));
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setCars([]);
          setFetchError(
            getErrorMessage(err, 'Unable to reach showroom inventory server right now.')
          );
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    const nextParams = new URLSearchParams();
    Object.entries(effectiveFilters).forEach(([k, v]) => {
      if (v && !(k === 'page' && v === 1) && !(k === 'sort' && v === 'newest')) {
        nextParams.set(k, String(v));
      }
    });
    setSearchParams(nextParams, { replace: true });

    fetchCars();
    return () => controller.abort();
  }, [effectiveFilters, setSearchParams, reloadNonce]);

  const updateFilter = useCallback((key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value, page: 1 }));
  }, []);

  const applyPricePreset = useCallback((min, max) => {
    setFilters((prev) => ({ ...prev, minPrice: min, maxPrice: max, page: 1 }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters({
      search: '',
      brand: '',
      minPrice: '',
      maxPrice: '',
      year: '',
      fuelType: '',
      transmission: '',
      rtoCode: '',
      priceNegotiable: '',
      sort: 'newest',
      page: 1,
    });
  }, []);

  const hasActiveFilters = Boolean(
    filters.search ||
      filters.brand ||
      filters.minPrice ||
      filters.maxPrice ||
      filters.year ||
      filters.fuelType ||
      filters.transmission ||
      filters.rtoCode ||
      filters.priceNegotiable
  );

  const catalogStructuredData = useMemo(() => {
    const origin =
      import.meta.env.VITE_SITE_URL ||
      (typeof window !== 'undefined' ? window.location.origin : '');
    return {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
        { '@type': 'ListItem', position: 2, name: 'Available Cars', item: `${origin}/cars` },
      ],
    };
  }, []);

  const sliderMaxValue = Number(filters.maxPrice) || 5000000;

  const filterSidebarContent = (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
        <span className="text-xs font-bold uppercase tracking-wider text-neutral-900">
          Filter By
        </span>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="text-xs font-semibold text-orange-600 hover:underline"
          >
            Reset All
          </button>
        )}
      </div>

      {/* Price Range */}
      <div>
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold uppercase tracking-wider text-neutral-700">
            Price Range
          </label>
          <span className="text-[11px] font-semibold text-orange-600">
            Up to {formatLakh(sliderMaxValue)}
          </span>
        </div>

        <input
          type="range"
          min="200000"
          max="5000000"
          step="50000"
          value={Math.min(5000000, Math.max(200000, sliderMaxValue))}
          onChange={(e) => updateFilter('maxPrice', e.target.value === '5000000' ? '' : e.target.value)}
          aria-label="Maximum price slider"
          className="mt-3 w-full accent-orange-600"
        />

        <div className="mt-2 grid grid-cols-2 gap-2">
          <input
            type="number"
            min="0"
            step="50000"
            value={filters.minPrice}
            onChange={(e) => updateFilter('minPrice', e.target.value)}
            placeholder="Min ₹"
            aria-label="Minimum price"
            className="w-full rounded-lg border border-neutral-200 bg-[#FAFAFA] px-2.5 py-1.5 text-xs outline-none focus:border-orange-500 focus:bg-white"
          />
          <input
            type="number"
            min="0"
            step="50000"
            value={filters.maxPrice}
            onChange={(e) => updateFilter('maxPrice', e.target.value)}
            placeholder="Max ₹"
            aria-label="Maximum price"
            className="w-full rounded-lg border border-neutral-200 bg-[#FAFAFA] px-2.5 py-1.5 text-xs outline-none focus:border-orange-500 focus:bg-white"
          />
        </div>

        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {PRICE_PRESETS.map((preset) => {
            const active = filters.minPrice === preset.min && filters.maxPrice === preset.max;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => applyPricePreset(preset.min, preset.max)}
                className={`rounded-md px-2 py-1 text-[11px] font-medium transition ${
                  active
                    ? 'bg-neutral-900 text-white'
                    : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Brands */}
      {filterOptions.brands.length > 0 && (
        <div className="border-t border-neutral-100 pt-5">
          <p className="text-xs font-bold uppercase tracking-wider text-neutral-700">Brands</p>
          <div className="mt-2.5 max-h-44 space-y-1.5 overflow-y-auto pr-1">
            {filterOptions.brands.map((brand) => {
              const checked = filters.brand === brand;
              return (
                <label
                  key={brand}
                  className="flex cursor-pointer items-center gap-2 rounded-md px-1 py-1 text-xs text-neutral-700 hover:bg-neutral-50"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => updateFilter('brand', checked ? '' : brand)}
                    className="h-3.5 w-3.5 rounded border-neutral-300 accent-orange-600"
                  />
                  <span className={checked ? 'font-semibold text-neutral-900' : ''}>{brand}</span>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {/* Year Pills (inspired by luxury showroom screenshot) */}
      {filterOptions.years.length > 0 && (
        <div className="border-t border-neutral-100 pt-5">
          <p className="text-xs font-bold uppercase tracking-wider text-neutral-700">Year</p>
          <div className="mt-2.5 grid grid-cols-3 gap-1.5">
            {filterOptions.years.slice(0, 9).map((y) => {
              const active = String(filters.year) === String(y);
              return (
                <button
                  key={y}
                  type="button"
                  onClick={() => updateFilter('year', active ? '' : String(y))}
                  className={`rounded-lg border py-1.5 text-xs font-medium transition ${
                    active
                      ? 'border-neutral-900 bg-neutral-900 text-white'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400'
                  }`}
                >
                  {y}+
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Fuel Type */}
      <div className="border-t border-neutral-100 pt-5">
        <p className="text-xs font-bold uppercase tracking-wider text-neutral-700">Fuel Type</p>
        <div className="mt-2.5 space-y-1.5">
          {filterOptions.fuelTypes.map((fuel) => {
            const checked = filters.fuelType === fuel;
            return (
              <label
                key={fuel}
                className="flex cursor-pointer items-center gap-2 rounded-md px-1 py-1 text-xs text-neutral-700 hover:bg-neutral-50"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => updateFilter('fuelType', checked ? '' : fuel)}
                  className="h-3.5 w-3.5 rounded border-neutral-300 accent-orange-600"
                />
                <span>{fuel}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Transmission */}
      <div className="border-t border-neutral-100 pt-5">
        <p className="text-xs font-bold uppercase tracking-wider text-neutral-700">Transmission</p>
        <div className="mt-2.5 grid grid-cols-2 gap-1.5">
          {filterOptions.transmissions.map((t) => {
            const active = filters.transmission === t;
            return (
              <button
                key={t}
                type="button"
                onClick={() => updateFilter('transmission', active ? '' : t)}
                className={`rounded-lg border py-1.5 text-xs font-medium transition ${
                  active
                    ? 'border-neutral-900 bg-neutral-900 text-white'
                    : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400'
                }`}
              >
                {t}
              </button>
            );
          })}
        </div>
      </div>

      {/* RTO & Negotiable */}
      <div className="space-y-3 border-t border-neutral-100 pt-5">
        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-neutral-700">
            RTO Registration
          </label>
          <select
            value={filters.rtoCode}
            onChange={(e) => updateFilter('rtoCode', e.target.value)}
            aria-label="Filter by RTO"
            className="w-full rounded-lg border border-neutral-200 bg-white px-2.5 py-2 text-xs outline-none focus:border-orange-500"
          >
            <option value="">All RTOs</option>
            {filterOptions.rtoCodes.map((rto) => (
              <option key={rto} value={rto}>
                {rto}
              </option>
            ))}
          </select>
        </div>

        <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-neutral-200 bg-[#FAFAFA] px-3 py-2 text-xs font-semibold text-neutral-800">
          <input
            type="checkbox"
            checked={filters.priceNegotiable === 'true'}
            onChange={(e) => updateFilter('priceNegotiable', e.target.checked ? 'true' : '')}
            className="h-3.5 w-3.5 rounded border-neutral-300 accent-orange-600"
          />
          Negotiable Price Only
        </label>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <SEO
        title={
          filters.brand
            ? `Pre-Owned ${filters.brand} Cars for Sale in Delhi`
            : 'Available Pre-Owned Cars in Delhi'
        }
        description="Browse 25+ inspected pre-owned cars at NARULA CARS, Karol Bagh, New Delhi. Filter by brand, budget range, negotiable deals, fuel type, transmission, and RTO."
        keywords="available used cars Delhi, second hand cars Karol Bagh, pre-owned cars price range, negotiable cars"
        canonicalPath="/cars"
        structuredData={catalogStructuredData}
      />

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-2 text-xs text-neutral-400">
        <Link to="/" className="hover:text-neutral-900">
          Home
        </Link>
        <span>/</span>
        <span className="font-medium text-neutral-700">Used Cars in Karol Bagh, Delhi</span>
      </nav>

      {/* Dual Promo Cards Strip (True Value + Spinny Inspiration) */}
      <div className="mb-8 grid gap-4 md:grid-cols-2">
        <Link
          to="/contact"
          className="group flex items-center justify-between gap-4 rounded-2xl bg-neutral-900 p-5 text-white transition hover:bg-neutral-800"
        >
          <div>
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-orange-400">
              <Landmark className="h-3 w-3" />
              Easy Car Loans
            </span>
            <p className="mt-1 text-base font-bold">Need Finance &amp; Insurance?</p>
            <p className="mt-0.5 text-xs text-neutral-300">
              Flexible EMI options &amp; instant insurance assistance at our showroom.
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-white group-hover:bg-orange-600">
            Enquire &rarr;
          </span>
        </Link>

        <a
          href={buildWhatsAppUrl(
            settings.whatsapp || settings.phone,
            'Hi NARULA CARS, I would like to book a test drive or exchange my old car.'
          )}
          target="_blank"
          rel="noreferrer"
          className="group flex items-center justify-between gap-4 rounded-2xl border border-orange-200 bg-gradient-to-r from-orange-50 to-amber-50 p-5 text-neutral-900 transition hover:border-orange-400"
        >
          <div>
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-orange-700">
              <Repeat className="h-3 w-3" />
              Sales &amp; Exchange
            </span>
            <p className="mt-1 text-base font-bold">In-Store Test Drive or Car Exchange</p>
            <p className="mt-0.5 text-xs text-neutral-600">
              Visit Karol Bagh Tue–Sun (10 AM–8 PM) or message us on WhatsApp.
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-neutral-900 px-3 py-1.5 text-xs font-semibold text-white group-hover:bg-orange-600">
            WhatsApp &rarr;
          </span>
        </a>
      </div>

      {/* Header + Search + Sort */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-neutral-200 pb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-orange-600">
            Inventory · {pagination.total} Cars
          </p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-neutral-900">
            Pre-Owned Cars in Delhi
          </h1>
          <p className="mt-1 text-xs text-neutral-500">
            {pagination.total} {pagination.total === 1 ? 'car' : 'cars'} spotted at our Karol Bagh
            showroom
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-neutral-400" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => updateFilter('search', e.target.value)}
              placeholder="Search model, brand, RTO..."
              aria-label="Search model, brand, or RTO"
              className="w-48 rounded-xl border border-neutral-200 bg-white py-2 pl-8 pr-3 text-xs outline-none focus:border-orange-500 sm:w-56"
            />
          </div>

          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-300 bg-white px-3 py-2 text-xs font-semibold text-neutral-800 lg:hidden"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-orange-600" />
            Filters
          </button>

          <select
            value={filters.sort}
            onChange={(e) => updateFilter('sort', e.target.value)}
            aria-label="Sort cars"
            className="rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs font-semibold text-neutral-800 outline-none focus:border-orange-500"
          >
            <option value="newest">Sort: Newest Arrivals</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="km_asc">Lowest Kilometers</option>
          </select>
        </div>
      </div>

      {/* Horizontal Quick Brand Pills (Car Giant Inspiration) */}
      {filterOptions.brands.length > 0 && (
        <div className="mt-5 flex items-center gap-2 overflow-x-auto pb-2">
          <button
            type="button"
            onClick={() => updateFilter('brand', '')}
            className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              !filters.brand
                ? 'bg-neutral-900 text-white'
                : 'border border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400'
            }`}
          >
            All
          </button>
          {filterOptions.brands.map((brand) => {
            const active = filters.brand === brand;
            return (
              <button
                key={brand}
                type="button"
                onClick={() => updateFilter('brand', active ? '' : brand)}
                className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-neutral-900 text-white'
                    : 'border border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400'
                }`}
              >
                {brand}
              </button>
            );
          })}
        </div>
      )}

      {/* 2-Column Sidebar + Inventory Grid */}
      <div className="mt-6 grid gap-7 lg:grid-cols-12">
        {/* Desktop Sticky Left Sidebar */}
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-20 rounded-2xl border border-neutral-200 bg-white p-5">
            {filterSidebarContent}
          </div>
        </aside>

        {/* Mobile Filter Drawer */}
        {mobileFiltersOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-neutral-950/50"
              onClick={() => setMobileFiltersOpen(false)}
            />
            <div className="relative z-10 h-full w-80 max-w-full overflow-y-auto bg-white p-5 shadow-2xl">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-sm font-bold text-neutral-900">Filter Inventory</h2>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  aria-label="Close filters"
                  className="rounded-lg border border-neutral-200 p-1.5 text-neutral-600"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              {filterSidebarContent}
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="mt-6 w-full rounded-xl bg-neutral-900 py-2.5 text-xs font-semibold text-white"
              >
                Show Results ({pagination.total})
              </button>
            </div>
          </div>
        )}

        {/* Right Inventory Results */}
        <div className="lg:col-span-9">
          {loading ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="h-80 animate-pulse rounded-2xl bg-neutral-200" />
              ))}
            </div>
          ) : fetchError ? (
            <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-10 text-center">
              <AlertCircle className="mx-auto h-9 w-9 text-rose-500" />
              <h3 className="mt-3 text-base font-bold text-neutral-900">
                Could not load vehicles right now
              </h3>
              <p className="mt-1 text-xs text-neutral-600">{fetchError}</p>
              <button
                type="button"
                onClick={() => setReloadNonce((n) => n + 1)}
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-neutral-900 px-4 py-2 text-xs font-semibold text-white hover:bg-orange-600"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Retry Connection
              </button>
            </div>
          ) : cars.length === 0 ? (
            <div className="rounded-2xl border border-neutral-200 bg-white p-12 text-center">
              <Car className="mx-auto h-10 w-10 text-neutral-300" />
              <h3 className="mt-3 text-base font-bold text-neutral-900">No matching vehicles</h3>
              <p className="mt-1 text-xs text-neutral-500">
                Adjust your brand, price range, or filter selections.
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-4 rounded-xl bg-neutral-900 px-4 py-2 text-xs font-semibold text-white"
                >
                  Clear Filters
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {cars.map((car) => (
                  <CarCard key={car._id} car={car} />
                ))}
              </div>

              {pagination.totalPages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-3">
                  <button
                    type="button"
                    disabled={pagination.page <= 1}
                    onClick={() => setFilters((prev) => ({ ...prev, page: prev.page - 1 }))}
                    className="rounded-xl border border-neutral-300 bg-white px-4 py-2 text-xs font-semibold text-neutral-700 disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <span className="text-xs font-medium text-neutral-500">
                    Page {pagination.page} of {pagination.totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={pagination.page >= pagination.totalPages}
                    onClick={() => setFilters((prev) => ({ ...prev, page: prev.page + 1 }))}
                    className="rounded-xl border border-neutral-300 bg-white px-4 py-2 text-xs font-semibold text-neutral-700 disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
