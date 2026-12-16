import { Link } from 'react-router-dom';
import { Navigation } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { buildWhatsAppUrl } from '../utils/formatters';

export default function Footer() {
  const { settings } = useSettings();
  const directionsUrl =
    settings.directionsUrl ||
    `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(settings.address || 'NARULA CARS Karol Bagh New Delhi')}`;

  return (
    <footer className="border-t border-neutral-200 bg-white text-neutral-600">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-4">
        <div>
          <div className="flex items-center gap-2.5">
            <img
              src={settings.logo || '/narula-cars-logo.jpg'}
              alt={settings.businessName || 'NARULA CARS'}
              width="56"
              height="32"
              loading="lazy"
              className="h-8 w-14 rounded-md object-cover"
            />
            <span className="text-sm font-bold tracking-tight text-neutral-900">
              {settings.businessName || 'NARULA CARS'}
            </span>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-neutral-500">{settings.description}</p>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-widest text-neutral-900">
            Navigation
          </h4>
          <ul className="mt-3 space-y-2 text-xs">
            <li>
              <Link to="/" className="hover:text-neutral-900">
                Home
              </Link>
            </li>
            <li>
              <Link to="/cars" className="hover:text-neutral-900">
                Available Cars
              </Link>
            </li>
            <li>
              <Link to="/about" className="hover:text-neutral-900">
                About Us
              </Link>
            </li>
            <li>
              <Link to="/contact" className="hover:text-neutral-900">
                Contact &amp; Directions
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-widest text-neutral-900">
            Hours &amp; Services
          </h4>
          <p className="mt-3 text-xs leading-relaxed text-neutral-600">
            {settings.openingHours || 'Tue–Sun: 10:00 AM – 8:00 PM | Mon: Closed'}
          </p>
          <p className="mt-2 text-xs leading-relaxed text-neutral-500">
            {settings.servicesSummary ||
              'Sales, exchange services, finance & insurance facilities, in-store shopping & delivery.'}
          </p>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-widest text-neutral-900">
            Showroom
          </h4>
          <ul className="mt-3 space-y-2 text-xs text-neutral-500">
            <li>{settings.address}</li>
            {settings.plusCode && (
              <li className="text-[11px] text-neutral-400">Plus Code: {settings.plusCode}</li>
            )}
            <li>
              <a href={`tel:${settings.phone}`} className="font-medium text-neutral-900 hover:underline">
                {settings.phone}
              </a>
            </li>
            <li className="flex flex-wrap gap-3 pt-1">
              <a
                href={directionsUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-medium text-neutral-900 hover:text-orange-600"
              >
                <Navigation className="h-3 w-3" />
                Get Directions
              </a>
              <a
                href={buildWhatsAppUrl(
                  settings.whatsapp || settings.phone,
                  'Hello NARULA CARS, I want to enquire about available cars.'
                )}
                target="_blank"
                rel="noreferrer"
                className="inline-block font-medium text-orange-600 hover:underline"
              >
                WhatsApp &rarr;
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-neutral-100 px-4 py-4 text-center text-xs text-neutral-400">
        &copy; {new Date().getFullYear()} {settings.businessName || 'NARULA CARS'}
      </div>
    </footer>
  );
}
