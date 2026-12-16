import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  ArrowRight,
  ShieldCheck,
  FileCheck2,
  BadgeIndianRupee,
  Award,
  Navigation,
  Sparkles,
  Repeat,
  Landmark,
  CheckCircle2,
} from 'lucide-react';
import api from '../services/api';
import { useSettings } from '../context/SettingsContext';
import { buildWhatsAppUrl } from '../utils/formatters';
import CarCard from '../components/CarCard';
import SEO from '../components/SEO';

const PRICE_RANGES = [
  { label: 'Any Budget', min: '', max: '' },
  { label: 'Under ₹5L', min: '', max: '500000' },
  { label: '₹5L – ₹10L', min: '500000', max: '1000000' },
  { label: '₹10L – ₹15L', min: '1000000', max: '1500000' },
  { label: '₹15L – ₹25L', min: '1500000', max: '2500000' },
  { label: 'Above ₹25L', min: '2500000', max: '' },
];

const TESTIMONIALS = [
  {
    name: 'Rohit Sharma',
    meta: '2021 Hyundai Creta SX · New Delhi',
    quote: 'Transparent pricing and zero hidden charges. My DL RTO transfer was completed within a week.',
  },
  {
    name: 'Ananya Verma',
    meta: '2022 Maruti Baleno Alpha · Gurugram',
    quote: 'Every service record was shared upfront. Driving away felt as confident as buying new.',
  },
  {
    name: 'Vikramjeet Singh',
    meta: '2020 Tata Harrier XZ · Noida',
    quote: 'Clean showroom experience, smooth test drive, and supportive staff through RC handover.',
  },
];

export default function HomePage() {
  const navigate = useNavigate();
  const { settings } = useSettings();
  const [cars, setCars] = useState([]);
  const [brands, setBrands] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('');
  const [selectedPriceIdx, setSelectedPriceIdx] = useState('0');

  useEffect(() => {
    const controller = new AbortController();
    api
      .get('/cars', { params: { limit: 8, sort: 'newest' }, signal: controller.signal })
      .then(({ data }) => {
        setCars(data.cars || []);
        setBrands(data.filters?.brands || []);
        setTotalCount(data.pagination?.total || (data.cars || []).length);
      })
      .catch(() => {
        if (!controller.signal.aborted) setCars([]);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('search', searchQuery.trim());
    if (selectedBrand) params.set('brand', selectedBrand);
    const range = PRICE_RANGES[Number(selectedPriceIdx)] || PRICE_RANGES[0];
    if (range.min) params.set('minPrice', range.min);
    if (range.max) params.set('maxPrice', range.max);
    navigate(`/cars?${params.toString()}`);
  };

  const { featuredCars, recentCars } = useMemo(() => {
    const markedFeatured = cars.filter((c) => c.isFeatured);
    return {
      featuredCars: (markedFeatured.length > 0 ? markedFeatured : cars).slice(0, 3),
      recentCars: cars.slice(0, 6),
    };
  }, [cars]);

  const homeStructuredData = useMemo(() => {
    const origin =
      import.meta.env.VITE_SITE_URL ||
      (typeof window !== 'undefined' ? window.location.origin : '');
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'AutoDealer',
        name: settings.businessName || 'NARULA CARS',
        description: settings.description,
        url: origin,
        telephone: settings.phone,
        email: settings.email,
        address: {
          '@type': 'PostalAddress',
          streetAddress: settings.address,
          addressLocality: 'Karol Bagh, New Delhi',
          addressRegion: 'Delhi',
          postalCode: '110005',
          addressCountry: 'IN',
        },
        hasMap: settings.directionsUrl,
        openingHours: ['Su 10:00-20:00', 'Tu-Sa 10:00-20:00'],
        logo: `${origin}${settings.logo || '/narula-cars-logo.jpg'}`,
      },
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: settings.businessName || 'NARULA CARS',
        url: origin,
        potentialAction: {
          '@type': 'SearchAction',
          target: `${origin}/cars?search={search_term_string}`,
          'query-input': 'required name=search_term_string',
        },
      },
    ];
  }, [settings]);

  const directionsUrl =
    settings.directionsUrl ||
    `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
      settings.address || 'NARULA CARS Karol Bagh New Delhi'
    )}`;

  return (
    <div>
      <SEO
        title="Certified Pre-Owned Cars & Used Car Dealership"
        description="Explore quality pre-owned vehicles at the right price at NARULA CARS. Inspected used cars with negotiable pricing, finance, exchange, and full RTO transfer support."
        keywords="used cars Delhi, pre-owned cars Karol Bagh, second hand cars, NARULA CARS, certified used cars, RTO transfer"
        canonicalPath="/"
        image="/cars/mahindra-xuv700.jpg"
        structuredData={homeStructuredData}
      />

      {/* Showroom Hero Inspired by Modern Automotive Showrooms */}
      <section className="border-b border-neutral-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-3 py-1 text-[11px] font-semibold text-orange-700">
                <Sparkles className="h-3.5 w-3.5" />
                Karol Bagh's Trusted Pre-Owned Showroom · {totalCount || 25}+ Ready Cars
              </div>

              <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-neutral-900 sm:text-5xl">
                Find Your Perfect Pre-Owned Car
              </h1>
              <p className="mt-3.5 max-w-xl text-base leading-relaxed text-neutral-600">
                Explore quality pre-owned vehicles at the right price. Discover your next car with
                confidence—backed by sales, exchange, easy finance, insurance, and complete RTO
                transfer.
              </p>

              {/* Quick Budget Pills */}
              <div className="mt-5 flex flex-wrap gap-2">
                {PRICE_RANGES.slice(1).map((range) => (
                  <Link
                    key={range.label}
                    to={`/cars?${new URLSearchParams({
                      ...(range.min ? { minPrice: range.min } : {}),
                      ...(range.max ? { maxPrice: range.max } : {}),
                    }).toString()}`}
                    className="rounded-full border border-neutral-200 bg-[#FAFAFA] px-3 py-1.5 text-xs font-semibold text-neutral-700 transition hover:border-orange-500 hover:bg-orange-50 hover:text-orange-700"
                  >
                    {range.label}
                  </Link>
                ))}
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to="/cars"
                  className="inline-flex items-center gap-2 rounded-xl bg-neutral-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-orange-600"
                >
                  Explore Cars
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 rounded-xl border border-neutral-300 bg-white px-5 py-3 text-sm font-semibold text-neutral-900 transition hover:border-neutral-900"
                >
                  Contact Us
                </Link>
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-200 bg-[#FAFAFA] px-4 py-3 text-sm font-medium text-neutral-700 transition hover:border-neutral-900"
                >
                  <Navigation className="h-4 w-4 text-orange-600" />
                  Directions
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-100 shadow-lg">
                <img
                  src="/cars/mahindra-xuv700.jpg"
                  alt="NARULA CARS certified pre-owned SUV showcase"
                  width="960"
                  height="600"
                  fetchpriority="high"
                  decoding="async"
                  className="aspect-[16/10] w-full object-cover"
                />
                <div className="absolute inset-x-4 bottom-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-neutral-950/85 px-4 py-3 text-white backdrop-blur-md">
                  <div className="flex items-center gap-2 text-xs font-medium">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    <span>150+ Point Inspected · Verified RC &amp; History</span>
                  </div>
                  <Link
                    to="/cars"
                    className="text-xs font-semibold text-orange-400 hover:underline"
                  >
                    Browse All &rarr;
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Search Bar Strip */}
          <form
            onSubmit={handleHeroSearch}
            className="mt-8 grid gap-3 rounded-2xl border border-neutral-200 bg-[#FAFAFA] p-3.5 sm:grid-cols-2 lg:grid-cols-4"
          >
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-neutral-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search brand, model, or fuel..."
                aria-label="Search brand or model"
                className="w-full rounded-xl border border-neutral-200 bg-white py-2.5 pl-10 pr-3 text-sm outline-none focus:border-orange-500"
              />
            </div>

            <select
              value={selectedBrand}
              onChange={(e) => setSelectedBrand(e.target.value)}
              aria-label="Brand"
              className="rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-sm text-neutral-800 outline-none focus:border-orange-500"
            >
              <option value="">All Brands</option>
              {brands.map((brand) => (
                <option key={brand} value={brand}>
                  {brand}
                </option>
              ))}
            </select>

            <select
              value={selectedPriceIdx}
              onChange={(e) => setSelectedPriceIdx(e.target.value)}
              aria-label="Price Range"
              className="rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-sm text-neutral-800 outline-none focus:border-orange-500"
            >
              {PRICE_RANGES.map((range, idx) => (
                <option key={range.label} value={String(idx)}>
                  {range.label}
                </option>
              ))}
            </select>

            <button
              type="submit"
              className="rounded-xl bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-neutral-900"
            >
              Find My Car
            </button>
          </form>

          {/* Brand Quick Strip */}
          {brands.length > 0 && (
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                Popular Brands:
              </span>
              {brands.slice(0, 10).map((brand) => (
                <Link
                  key={brand}
                  to={`/cars?brand=${encodeURIComponent(brand)}`}
                  className="rounded-full border border-neutral-200 bg-white px-3 py-1 text-xs font-medium text-neutral-700 transition hover:border-neutral-900 hover:text-neutral-900"
                >
                  {brand}
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Dual Editorial Promo Banners (True Value + Spinny Inspiration) */}
      <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="relative flex flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br from-neutral-900 via-neutral-800 to-neutral-900 p-6 text-white shadow-sm sm:p-7">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-orange-300">
                <Landmark className="h-3.5 w-3.5" />
                Finance &amp; Insurance Desk
              </span>
              <h2 className="mt-3 text-xl font-bold tracking-tight">
                Wondering How To Finance Your Car?
              </h2>
              <p className="mt-2 max-w-md text-xs leading-relaxed text-neutral-300">
                Drive home faster with flexible EMI plans, quick loan approvals, and comprehensive
                motor insurance right at our Karol Bagh showroom.
              </p>
            </div>
            <div className="mt-5">
              <Link
                to="/contact"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-orange-400 hover:text-orange-300"
              >
                Check Finance Options &rarr;
              </Link>
            </div>
          </div>

          <div className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-orange-200/70 bg-gradient-to-br from-orange-50 via-white to-amber-50/70 p-6 text-neutral-900 shadow-sm sm:p-7">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-600/10 px-2.5 py-1 text-[11px] font-semibold text-orange-700">
                <Repeat className="h-3.5 w-3.5" />
                Exchange &amp; Test Drive
              </span>
              <h2 className="mt-3 text-xl font-bold tracking-tight">
                Upgrade or Exchange Your Existing Car
              </h2>
              <p className="mt-2 max-w-md text-xs leading-relaxed text-neutral-600">
                Bring your current car for an instant fair valuation and trade up to any inspected
                vehicle with negotiable pricing and complete RC transfer.
              </p>
            </div>
            <div className="mt-5">
              <a
                href={buildWhatsAppUrl(
                  settings.whatsapp || settings.phone,
                  'Hi NARULA CARS, I want to enquire about exchanging my car or booking a test drive.'
                )}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-orange-600 hover:underline"
              >
                Get Exchange Valuation on WhatsApp &rarr;
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Cars */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-orange-600">
              Handpicked Showcase
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-neutral-900">
              Featured Cars
            </h2>
          </div>
          <Link
            to="/cars"
            className="rounded-full border border-neutral-300 bg-white px-4 py-1.5 text-xs font-semibold text-neutral-900 transition hover:border-neutral-900"
          >
            View All &rarr;
          </Link>
        </div>

        {loading ? (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div key={item} className="h-80 animate-pulse rounded-2xl bg-neutral-200" />
            ))}
          </div>
        ) : featuredCars.length > 0 ? (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featuredCars.map((car) => (
              <CarCard key={car._id} car={car} />
            ))}
          </div>
        ) : (
          <div className="mt-6 rounded-2xl border border-neutral-200 bg-white p-10 text-center text-sm text-neutral-500">
            Showroom inventory is syncing. Visit <Link to="/cars" className="font-semibold text-orange-600 underline">Available Cars</Link> or contact us directly.
          </div>
        )}
      </section>

      {/* Why Choose Us */}
      <section className="border-y border-neutral-200 bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-neutral-400">
                The Narula Promise
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-neutral-900">
                Why Buy from NARULA CARS
              </h2>
            </div>
          </div>
          <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: ShieldCheck,
                title: '150+ Point Inspection',
                desc: 'Mechanical, body, and odometer checks verified before every listing.',
              },
              {
                icon: BadgeIndianRupee,
                title: 'Negotiable & Clear Pricing',
                desc: 'Honest deals with zero hidden charges plus bank finance assistance.',
              },
              {
                icon: FileCheck2,
                title: 'Complete RTO Transfer',
                desc: 'RC transfer, NOC clearance, and hypothecation support handled end-to-end.',
              },
              {
                icon: Award,
                title: 'In-Store & Delivery',
                desc: 'Visit our Karol Bagh lot Tue–Sun 10 AM–8 PM or request doorstep delivery.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-neutral-200/80 bg-[#FAFAFA] p-5"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-sm font-bold text-neutral-900">{item.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-neutral-500">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Recently Added */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-orange-600">
              Fresh On The Lot
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-neutral-900">
              Recently Added Vehicles
            </h2>
          </div>
          <Link
            to="/cars"
            className="rounded-full border border-neutral-300 bg-white px-4 py-1.5 text-xs font-semibold text-neutral-900 hover:border-neutral-900"
          >
            Browse All Cars &rarr;
          </Link>
        </div>

        {!loading && recentCars.length > 0 && (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {recentCars.map((car) => (
              <CarCard key={car._id} car={car} />
            ))}
          </div>
        )}
      </section>

      {/* Showroom & Testimonials Strip */}
      <section className="border-t border-neutral-200 bg-white py-12">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-neutral-400">
              Visit Our Showroom
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-neutral-900">
              Honest Pre-Owned Buying Experience
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-neutral-500">{settings.description}</p>
            <p className="mt-2 text-xs text-neutral-500">
              {settings.address} · {settings.openingHours || 'Tue–Sun: 10 AM – 8 PM'}
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <a
                href={directionsUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-300 px-4 py-2 text-xs font-semibold text-neutral-900 hover:border-neutral-900"
              >
                <Navigation className="h-3.5 w-3.5 text-orange-600" />
                Get Directions
              </a>
              <Link
                to="/about"
                className="rounded-xl border border-neutral-300 px-4 py-2 text-xs font-semibold text-neutral-900 hover:border-neutral-900"
              >
                About Us
              </Link>
              <a
                href={buildWhatsAppUrl(
                  settings.whatsapp || settings.phone,
                  'Hi NARULA CARS, I would like to schedule a showroom visit.'
                )}
                target="_blank"
                rel="noreferrer"
                className="rounded-xl bg-neutral-900 px-4 py-2 text-xs font-semibold text-white hover:bg-orange-600"
              >
                Chat on WhatsApp
              </a>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {TESTIMONIALS.map((item) => (
              <div
                key={item.name}
                className="flex flex-col justify-between rounded-2xl border border-neutral-200 bg-[#FAFAFA] p-4"
              >
                <p className="text-xs leading-relaxed text-neutral-600">"{item.quote}"</p>
                <div className="mt-4 border-t border-neutral-200 pt-3">
                  <p className="text-xs font-bold text-neutral-900">{item.name}</p>
                  <p className="text-[11px] text-neutral-400">{item.meta}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
