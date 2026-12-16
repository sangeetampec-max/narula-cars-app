import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Phone, MessageCircle, Navigation, Heart } from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import { useSettings } from '../context/SettingsContext';
import { useShortlist } from '../context/ShortlistContext';
import {
  FALLBACK_CAR_IMAGE,
  RTO_STATUS_LABELS,
  buildWhatsAppUrl,
  estimateMonthlyEMI,
  formatINR,
  formatKm,
  formatLakh,
  getCarUrl,
  optimizeImageUrl,
} from '../utils/formatters';
import EnquiryForm from '../components/EnquiryForm';
import SEO from '../components/SEO';

export default function CarDetailsPage() {
  const { id } = useParams();
  const { settings } = useSettings();
  const { isShortlisted, toggleShortlist } = useShortlist();
  const [car, setCar] = useState(null);
  const [activeImage, setActiveImage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [offerMessage, setOfferMessage] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    api
      .get(`/cars/${id}`, { signal: controller.signal })
      .then(({ data }) => {
        setCar(data.car);
        setActiveImage(0);
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setError(getErrorMessage(err, 'Car not found.'));
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [id]);

  const carStructuredData = useMemo(() => {
    if (!car) return null;
    const origin =
      import.meta.env.VITE_SITE_URL ||
      (typeof window !== 'undefined' ? window.location.origin : '');
    const canonicalUrl = `${origin}${getCarUrl(car)}`;
    const primaryImage = car.images?.[0]?.url || FALLBACK_CAR_IMAGE;
    const absoluteImage = primaryImage.startsWith('http')
      ? primaryImage
      : `${origin}${primaryImage}`;

    const availabilityMap = {
      available: 'https://schema.org/InStock',
      reserved: 'https://schema.org/LimitedAvailability',
      sold: 'https://schema.org/OutOfStock',
    };

    return [
      {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: `${car.manufacturingYear} ${car.brand} ${car.model} ${car.variant}`,
        description:
          car.description ||
          `${car.manufacturingYear} ${car.brand} ${car.model} (${car.variant}) with ${formatKm(car.kilometersDriven)}.`,
        image: [absoluteImage],
        brand: {
          '@type': 'Brand',
          name: car.brand,
        },
        offers: {
          '@type': 'Offer',
          url: canonicalUrl,
          priceCurrency: 'INR',
          price: Number(car.price),
          availability: availabilityMap[car.status] || 'https://schema.org/InStock',
          itemCondition: 'https://schema.org/UsedCondition',
        },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
          { '@type': 'ListItem', position: 2, name: 'Available Cars', item: `${origin}/cars` },
          {
            '@type': 'ListItem',
            position: 3,
            name: `${car.manufacturingYear} ${car.brand} ${car.model}`,
            item: canonicalUrl,
          },
        ],
      },
    ];
  }, [car]);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="h-96 animate-pulse rounded-xl bg-neutral-200" />
      </div>
    );
  }

  if (error || !car) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <SEO title="Vehicle Unavailable" description="Requested vehicle was not found." noindex />
        <h1 className="text-xl font-bold text-neutral-900">Vehicle Unavailable</h1>
        <p className="mt-2 text-sm text-neutral-500">{error || 'This car could not be found.'}</p>
        <Link
          to="/cars"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-neutral-900 px-4 py-2 text-xs font-medium text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Cars
        </Link>
      </div>
    );
  }

  const images =
    car.images?.length > 0 ? car.images : [{ url: FALLBACK_CAR_IMAGE, publicId: 'fallback' }];
  const currentImg = optimizeImageUrl(images[activeImage]?.url || FALLBACK_CAR_IMAGE, 1200);

  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsapp || settings.phone,
    `Hello ${settings.businessName || 'NARULACARS'}, I am interested in the ${car.manufacturingYear} ${car.brand} ${car.model} (${car.variant}) listed at ${formatINR(car.price)}.`
  );

  const specs = [
    ['Manufacturing Year', car.manufacturingYear],
    ['Registration Year', car.registrationYear || car.manufacturingYear],
    ['Body Type', car.bodyType || 'SUV'],
    ['Seating', `${car.seatingCapacity || 5} Seater`],
    ['Kilometers', formatKm(car.kilometersDriven)],
    ['Fuel Type', car.fuelType],
    ['Transmission', car.transmission],
    ['Ownership', car.ownership],
    ['Color', car.color],
    ...(car.engineCapacity ? [['Engine / Battery', car.engineCapacity]] : []),
    [
      'Insurance',
      `${car.insuranceType || 'Comprehensive'}${car.insuranceValidTill ? ` (${car.insuranceValidTill})` : ''}`,
    ],
    ['Tyre Condition', car.tyreCondition || 'Good (70-85%)'],
    ['Accidental History', car.accidentalHistory || 'Non-Accidental'],
    [
      'RTO Location',
      [car.rtoCode, car.rtoCity, car.rtoState].filter(Boolean).join(' · ') || 'Verified RTO',
    ],
  ];

  const carTitle = `${car.manufacturingYear} ${car.brand} ${car.model} ${car.variant}`;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <SEO
        title={`${carTitle} — ${formatINR(car.price)}`}
        description={`Buy ${carTitle} at ${formatINR(car.price)} (${formatKm(car.kilometersDriven)}, ${car.fuelType}, ${car.transmission}, ${car.rtoCode || 'Verified'} RTO) at NARULACARS.`}
        keywords={`${car.brand} ${car.model}, used ${car.brand}, ${car.manufacturingYear} ${car.model}, pre-owned ${car.bodyType || 'car'}`}
        canonicalPath={getCarUrl(car)}
        image={images[0]?.url || FALLBACK_CAR_IMAGE}
        type="product"
        structuredData={carStructuredData}
      />

      <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-2 text-xs text-neutral-400">
        <Link to="/" className="hover:text-neutral-900">
          Home
        </Link>
        <span>/</span>
        <Link to="/cars" className="hover:text-neutral-900">
          Available Cars
        </Link>
        <span>/</span>
        <span className="truncate text-neutral-700">{carTitle}</span>
      </nav>

      <Link
        to="/cars"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 hover:text-neutral-900"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Available Cars
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
            <div className="relative aspect-[16/10] bg-neutral-100">
              <img
                src={currentImg}
                alt={carTitle}
                width="960"
                height="600"
                fetchpriority="high"
                decoding="async"
                className="h-full w-full object-cover"
              />
              {car.status !== 'available' && (
                <span className="absolute left-3 top-3 rounded-md bg-neutral-900/90 px-2.5 py-1 text-[11px] font-semibold uppercase text-white">
                  {car.status}
                </span>
              )}
            </div>

            {images.length > 1 && (
              <div className="flex gap-2.5 overflow-x-auto border-t border-neutral-100 p-3">
                {images.map((img, idx) => (
                  <button
                    key={img.publicId || idx}
                    type="button"
                    onClick={() => setActiveImage(idx)}
                    className={`h-14 w-20 shrink-0 overflow-hidden rounded-lg border transition ${
                      idx === activeImage
                        ? 'border-neutral-900'
                        : 'border-transparent opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={optimizeImageUrl(img.url, 240)}
                      alt={`${carTitle} view ${idx + 1}`}
                      width="80"
                      height="56"
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-neutral-200 bg-white p-6">
            <h2 className="text-sm font-semibold uppercase tracking-widest text-neutral-500">
              Specifications
            </h2>
            <div className="mt-4 grid divide-y divide-neutral-100 sm:grid-cols-2 sm:gap-x-8 sm:divide-y-0">
              {specs.map(([label, val]) => (
                <div
                  key={label}
                  className="flex items-center justify-between border-b border-neutral-100 py-2.5 text-xs"
                >
                  <span className="text-neutral-500">{label}</span>
                  <span className="font-medium text-neutral-900">{val}</span>
                </div>
              ))}
            </div>

            <div className="mt-5 rounded-lg border border-neutral-200 bg-[#FAFAFA] p-4">
              <p className="text-xs font-semibold text-neutral-900">
                {RTO_STATUS_LABELS[car.rtoTransferStatus] || 'RTO Transfer Support Available'}
              </p>
              <p className="mt-1 text-xs text-neutral-500">
                {car.rtoTransferAvailable
                  ? 'RC transfer, NOC clearance, and ownership paperwork handled by the showroom.'
                  : 'Standard document verification provided.'}
                {car.rtoChargesEstimate > 0 && ` Est. RTO fee: ${formatINR(car.rtoChargesEstimate)}.`}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-neutral-200 bg-white p-6">
            <h2 className="text-sm font-semibold uppercase tracking-widest text-neutral-500">
              Overview &amp; Features
            </h2>
            {car.description && (
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-neutral-600">
                {car.description}
              </p>
            )}
            {car.features?.length > 0 && (
              <div className="mt-5 grid gap-2 sm:grid-cols-2">
                {car.features.map((feature) => (
                  <div key={feature} className="flex items-center gap-2 text-xs text-neutral-700">
                    <Check className="h-3.5 w-3.5 shrink-0 text-orange-600" />
                    <span>{feature}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-xl border border-neutral-200 bg-white p-6">
            <p className="text-xs font-medium uppercase tracking-widest text-neutral-400">
              {car.brand}
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-neutral-900">
              {car.manufacturingYear} {car.brand} {car.model}
            </h1>
            <p className="mt-0.5 text-sm text-neutral-500">{car.variant}</p>

            <div className="mt-5 border-y border-neutral-100 py-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-baseline gap-2.5">
                    <span className="text-3xl font-extrabold tracking-tight text-neutral-900">
                      {formatLakh(car.price)}
                    </span>
                    {car.originalPrice > car.price && (
                      <span className="text-xs text-neutral-400 line-through">
                        {formatLakh(car.originalPrice)}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-neutral-500">
                    {formatINR(car.price)}
                    {estimateMonthlyEMI(car.price) &&
                      ` · EMI from ${estimateMonthlyEMI(car.price)}/mo*`}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => toggleShortlist(car)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                    isShortlisted(car._id)
                      ? 'border-orange-500 bg-orange-50 text-orange-700'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400'
                  }`}
                >
                  <Heart
                    className={`h-3.5 w-3.5 ${
                      isShortlisted(car._id) ? 'fill-orange-600 text-orange-600' : ''
                    }`}
                  />
                  {isShortlisted(car._id) ? 'Shortlisted' : 'Shortlist'}
                </button>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                <span className="rounded-md border border-neutral-200 px-2 py-0.5 text-[11px] font-medium text-neutral-700">
                  {car.priceNegotiable !== false ? 'Negotiable Price' : 'Fixed Price'}
                </span>
                {car.financeAvailable !== false && (
                  <span className="rounded-md border border-neutral-200 px-2 py-0.5 text-[11px] text-neutral-600">
                    Finance Available
                  </span>
                )}
                {car.warrantyAvailable && (
                  <span className="rounded-md border border-orange-200 bg-orange-50 px-2 py-0.5 text-[11px] text-orange-700">
                    {car.warrantyDetails || 'Warranty Included'}
                  </span>
                )}
              </div>
              {car.priceNegotiable !== false && (
                <button
                  type="button"
                  onClick={() => {
                    setOfferMessage(
                      `Hi NARULACARS, I would like to make an offer for the ${car.manufacturingYear} ${car.brand} ${car.model} (${car.variant}) listed at ${formatINR(car.price)}. My offer price is ₹`
                    );
                    document.getElementById('enquire-now')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="mt-3 text-xs font-medium text-orange-600 hover:underline"
                >
                  Negotiate / Make an Offer &rarr;
                </button>
              )}
            </div>

            <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
              <a
                href={`tel:${settings.phone}`}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-4 py-2.5 text-xs font-medium text-neutral-900 hover:border-neutral-900"
              >
                <Phone className="h-3.5 w-3.5" />
                Call Dealer
              </a>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-neutral-900 px-4 py-2.5 text-xs font-medium text-white hover:bg-orange-600"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                WhatsApp
              </a>
              <a
                href={
                  settings.directionsUrl ||
                  `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
                    settings.address || 'NARULA CARS Karol Bagh New Delhi'
                  )}`
                }
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-neutral-200 bg-[#FAFAFA] px-4 py-2 text-xs font-medium text-neutral-700 hover:border-neutral-900 sm:col-span-2"
              >
                <Navigation className="h-3.5 w-3.5 text-orange-600" />
                Get Directions to Showroom ({settings.openingHours || 'Tue–Sun 10 AM–8 PM'})
              </a>
            </div>
          </div>

          <div id="enquire-now" className="rounded-xl border border-neutral-200 bg-white p-6">
            <h2 className="text-sm font-semibold uppercase tracking-widest text-neutral-500">
              Enquire Now
            </h2>
            <p className="mt-1 mb-4 text-xs text-neutral-500">
              Schedule a test drive or request inspection and RTO details.
            </p>
            <EnquiryForm car={car} prefillMessage={offerMessage} />
          </div>
        </div>
      </div>
    </div>
  );
}
