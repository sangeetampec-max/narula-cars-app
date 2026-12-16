import { useEffect, useMemo, useState } from 'react';
import { MapPin, Phone, Clock, Briefcase, Navigation, FileCheck2 } from 'lucide-react';
import api from '../services/api';
import { useSettings } from '../context/SettingsContext';
import { buildWhatsAppUrl } from '../utils/formatters';
import EnquiryForm from '../components/EnquiryForm';
import SEO from '../components/SEO';

const WEEKLY_HOURS = [
  ['Sunday', '10:00 AM – 8:00 PM'],
  ['Monday', 'Closed'],
  ['Tuesday', '10:00 AM – 8:00 PM'],
  ['Wednesday', '10:00 AM – 8:00 PM'],
  ['Thursday', '10:00 AM – 8:00 PM'],
  ['Friday', '10:00 AM – 8:00 PM'],
  ['Saturday', '10:00 AM – 8:00 PM'],
];

export default function ContactPage() {
  const { settings } = useSettings();
  const [cars, setCars] = useState([]);

  useEffect(() => {
    const controller = new AbortController();
    api
      .get('/cars', { params: { limit: 25 }, signal: controller.signal })
      .then(({ data }) => setCars(data.cars || []))
      .catch(() => {
        if (!controller.signal.aborted) setCars([]);
      });
    return () => controller.abort();
  }, []);

  const directionsUrl =
    settings.directionsUrl ||
    `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
      settings.address || 'NARULA CARS Karol Bagh New Delhi 110005'
    )}`;

  const mapEmbedUrl = `https://www.google.com/maps?q=${encodeURIComponent(
    `NARULA CARS, ${settings.address || 'Karol Bagh, New Delhi, 110005'}`
  )}&output=embed`;

  const structuredData = useMemo(() => {
    const origin =
      import.meta.env.VITE_SITE_URL ||
      (typeof window !== 'undefined' ? window.location.origin : '');
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'LocalBusiness',
        name: settings.businessName || 'NARULA CARS',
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
        hasMap: directionsUrl,
        openingHours: ['Su 10:00-20:00', 'Tu-Sa 10:00-20:00'],
        url: `${origin}/contact`,
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
          { '@type': 'ListItem', position: 2, name: 'Contact & Directions', item: `${origin}/contact` },
        ],
      },
    ];
  }, [settings, directionsUrl]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <SEO
        title="Contact & Directions — Visit NARULA CARS Karol Bagh"
        description={`Visit ${settings.businessName || 'NARULA CARS'} at ${settings.address}. Call ${settings.phone}, check opening hours (Tue–Sun 10 AM–8 PM), or get Google Maps directions.`}
        keywords="NARULA CARS Karol Bagh, NARULA CARS phone number, directions NARULA CARS, used car dealer New Delhi 110005"
        canonicalPath="/contact"
        structuredData={structuredData}
      />

      <div className="max-w-xl">
        <p className="text-xs font-semibold uppercase tracking-widest text-orange-600">
          Contact &amp; Directions
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-neutral-900">
          Visit {settings.businessName || 'NARULA CARS'}
        </h1>
        <p className="mt-2 text-sm text-neutral-500">
          Call our showroom, get live Google Maps directions to Karol Bagh, or send an enquiry
          online.
        </p>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-xl border border-neutral-200 bg-white p-6">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-neutral-500">
              Showroom Information
            </h2>
            <div className="mt-5 space-y-4 text-xs text-neutral-600">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-neutral-400" />
                <div>
                  <p className="font-semibold text-neutral-900">Address</p>
                  <p className="mt-0.5 leading-relaxed">{settings.address}</p>
                  {settings.plusCode && (
                    <p className="mt-1 text-[11px] text-neutral-400">
                      Plus Code: {settings.plusCode}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-neutral-400" />
                <div>
                  <p className="font-semibold text-neutral-900">Phone &amp; WhatsApp</p>
                  <a
                    href={`tel:${settings.phone}`}
                    className="mt-0.5 block font-medium text-neutral-900 hover:text-orange-600"
                  >
                    {settings.phone}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Briefcase className="mt-0.5 h-4 w-4 shrink-0 text-neutral-400" />
                <div>
                  <p className="font-semibold text-neutral-900">Services</p>
                  <p className="mt-0.5 text-neutral-500">
                    {settings.servicesSummary ||
                      'Used car sales, exchange services, finance facility, insurance facility, in-store shopping & delivery.'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <FileCheck2 className="mt-0.5 h-4 w-4 shrink-0 text-neutral-400" />
                <div>
                  <p className="font-semibold text-neutral-900">RTO &amp; Paperwork</p>
                  <p className="mt-0.5 text-neutral-500">
                    {settings.rtoSettings?.standardRtoFeeNote}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-neutral-400" />
                <div className="w-full">
                  <p className="font-semibold text-neutral-900">Opening Hours</p>
                  <div className="mt-1.5 space-y-1">
                    {WEEKLY_HOURS.map(([day, hrs]) => (
                      <div key={day} className="flex justify-between text-[11px]">
                        <span className="text-neutral-500">{day}</span>
                        <span
                          className={
                            hrs === 'Closed'
                              ? 'font-medium text-rose-600'
                              : 'font-medium text-neutral-800'
                          }
                        >
                          {hrs}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
              <a
                href={directionsUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-neutral-900 px-4 py-2.5 text-xs font-medium text-white transition hover:bg-orange-600"
              >
                <Navigation className="h-3.5 w-3.5" />
                Get Directions
              </a>
              <a
                href={buildWhatsAppUrl(
                  settings.whatsapp || settings.phone,
                  'Hello NARULA CARS, I would like to connect regarding your cars.'
                )}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center rounded-lg border border-neutral-300 bg-white px-4 py-2.5 text-xs font-medium text-neutral-900 hover:border-neutral-900"
              >
                WhatsApp
              </a>
            </div>
          </div>

          {/* Embedded Showroom Map */}
          <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
            <iframe
              title="NARULA CARS Karol Bagh Location Map"
              src={mapEmbedUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-56 w-full border-0"
            />
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-xl border border-neutral-200 bg-white p-6">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-neutral-500">
              Send Enquiry
            </h2>
            <p className="mt-1 mb-4 text-xs text-neutral-500">
              Select a car or ask about exchange, finance, insurance, or RTO transfer.
            </p>
            <EnquiryForm cars={cars} />
          </div>
        </div>
      </div>
    </div>
  );
}
