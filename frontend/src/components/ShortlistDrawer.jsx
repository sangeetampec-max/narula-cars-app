import { Link } from 'react-router-dom';
import { X, Heart, Trash2, MessageCircle, ArrowRight } from 'lucide-react';
import { useShortlist } from '../context/ShortlistContext';
import { useSettings } from '../context/SettingsContext';
import {
  buildWhatsAppUrl,
  formatKm,
  formatLakh,
  getCarPrimaryImage,
  getCarUrl,
} from '../utils/formatters';

export default function ShortlistDrawer() {
  const { shortlist, drawerOpen, setDrawerOpen, removeFromShortlist, clearShortlist } =
    useShortlist();
  const { settings } = useSettings();

  if (!drawerOpen) return null;

  const whatsappSummary = shortlist
    .map(
      (c, i) =>
        `${i + 1}. ${c.manufacturingYear} ${c.brand} ${c.model} (${formatLakh(c.price)})`
    )
    .join('\n');

  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsapp || settings.phone,
    `Hello ${settings.businessName || 'NARULA CARS'}, I shortlisted these cars on your website and would like more details:\n${whatsappSummary}`
  );

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-neutral-950/45 backdrop-blur-sm">
      <div
        className="fixed inset-0"
        aria-hidden="true"
        onClick={() => setDrawerOpen(false)}
      />

      <aside
        aria-label="Shortlisted Cars"
        className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4">
          <div className="flex items-center gap-2">
            <Heart className="h-4 w-4 fill-orange-600 text-orange-600" />
            <h2 className="text-sm font-bold text-neutral-900">
              Shortlisted Cars ({shortlist.length})
            </h2>
          </div>
          <div className="flex items-center gap-2">
            {shortlist.length > 0 && (
              <button
                type="button"
                onClick={clearShortlist}
                className="text-xs font-medium text-neutral-500 hover:text-rose-600"
              >
                Clear All
              </button>
            )}
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close shortlist"
              className="rounded-lg border border-neutral-200 p-1.5 text-neutral-600 hover:text-neutral-900"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {shortlist.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-orange-50 text-orange-600">
                <Heart className="h-5 w-5" />
              </div>
              <p className="mt-3 text-sm font-semibold text-neutral-900">
                No shortlisted vehicles yet
              </p>
              <p className="mt-1 max-w-xs text-xs text-neutral-500">
                Tap the heart icon on any car to save and compare your top picks before booking a
                test drive.
              </p>
              <Link
                to="/cars"
                onClick={() => setDrawerOpen(false)}
                className="mt-5 inline-flex items-center gap-1.5 rounded-lg bg-neutral-900 px-4 py-2 text-xs font-medium text-white hover:bg-orange-600"
              >
                Browse Showroom
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {shortlist.map((car) => (
                <div
                  key={car._id}
                  className="flex gap-3 rounded-xl border border-neutral-200 bg-white p-3 transition hover:border-neutral-300"
                >
                  <Link
                    to={getCarUrl(car)}
                    onClick={() => setDrawerOpen(false)}
                    className="h-20 w-24 shrink-0 overflow-hidden rounded-lg bg-neutral-100"
                  >
                    <img
                      src={getCarPrimaryImage(car, 320)}
                      alt={`${car.manufacturingYear} ${car.brand} ${car.model}`}
                      className="h-full w-full object-cover"
                    />
                  </Link>
                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          to={getCarUrl(car)}
                          onClick={() => setDrawerOpen(false)}
                          className="text-xs font-bold text-neutral-900 hover:text-orange-600"
                        >
                          {car.manufacturingYear} {car.brand} {car.model}
                        </Link>
                        <p className="text-[11px] text-neutral-500 line-clamp-1">{car.variant}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromShortlist(car._id)}
                        aria-label={`Remove ${car.model} from shortlist`}
                        className="rounded p-1 text-neutral-400 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <span className="text-sm font-bold text-neutral-900">
                        {formatLakh(car.price)}
                      </span>
                      <span className="text-[11px] text-neutral-500">
                        {formatKm(car.kilometersDriven)} · {car.fuelType}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {shortlist.length > 0 && (
          <div className="border-t border-neutral-200 bg-[#FAFAFA] p-4">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-neutral-900 px-4 py-3 text-xs font-semibold text-white transition hover:bg-orange-600"
            >
              <MessageCircle className="h-4 w-4" />
              Discuss Shortlist on WhatsApp
            </a>
          </div>
        )}
      </aside>
    </div>
  );
}
