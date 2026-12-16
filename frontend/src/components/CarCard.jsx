import { memo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Heart, MapPin, Sparkles } from 'lucide-react';
import {
  estimateMonthlyEMI,
  formatINR,
  formatKm,
  formatLakh,
  getCarPrimaryImage,
  getCarUrl,
} from '../utils/formatters';
import { useShortlist } from '../context/ShortlistContext';

function CarCard({ car }) {
  const { isShortlisted, toggleShortlist } = useShortlist();
  const shortlisted = isShortlisted(car._id);
  const imageUrl = getCarPrimaryImage(car, 700);
  const carUrl = getCarUrl(car);
  const hasSavings = car.originalPrice && Number(car.originalPrice) > Number(car.price);
  const emi = estimateMonthlyEMI(car.price);

  const handleHeartClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleShortlist(car);
  };

  return (
    <article className="card-shadow card-shadow-hover group flex flex-col overflow-hidden rounded-2xl border border-neutral-200/90 bg-white">
      <Link to={carUrl} className="relative block aspect-[16/10] overflow-hidden bg-neutral-100">
        <img
          src={imageUrl}
          alt={`${car.manufacturingYear} ${car.brand} ${car.model} ${car.variant}`}
          width="640"
          height="400"
          decoding="async"
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
        />

        {/* Status Pill (inspired by luxury showroom + True Value badges) */}
        <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
          {car.status === 'available' || !car.status ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700 shadow-sm backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Available
            </span>
          ) : (
            <span className="rounded-full bg-neutral-900/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
              {car.status}
            </span>
          )}

          {car.isFeatured && (
            <span className="inline-flex items-center gap-1 rounded-full bg-orange-600/95 px-2 py-1 text-[10px] font-semibold text-white shadow-sm">
              <Sparkles className="h-2.5 w-2.5" />
              Featured
            </span>
          )}
        </div>

        {/* Shortlist Heart Button (inspired by Spinny / True Value) */}
        <button
          type="button"
          onClick={handleHeartClick}
          aria-label={shortlisted ? `Remove ${car.model} from shortlist` : `Shortlist ${car.model}`}
          className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-neutral-700 shadow-sm backdrop-blur-sm transition hover:scale-105 hover:bg-white"
        >
          <Heart
            className={`h-4 w-4 transition ${
              shortlisted ? 'fill-orange-600 text-orange-600' : 'text-neutral-600'
            }`}
          />
        </button>

        {car.priceNegotiable !== false && (
          <span className="absolute bottom-2.5 left-3 rounded-md bg-neutral-900/80 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-sm">
            Negotiable
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-orange-600">
              {car.manufacturingYear} · {car.brand}
            </p>
            <h3 className="mt-0.5 text-base font-bold tracking-tight text-neutral-900 line-clamp-1">
              <Link to={carUrl} className="hover:text-orange-600">
                {car.model}
              </Link>
            </h3>
            <p className="text-xs text-neutral-500 line-clamp-1">{car.variant}</p>
          </div>
          {car.rtoCode && (
            <span className="shrink-0 rounded-md border border-neutral-200 bg-[#FAFAFA] px-2 py-0.5 text-[11px] font-semibold text-neutral-700">
              {car.rtoCode}
            </span>
          )}
        </div>

        {/* Compact Spec Pills */}
        <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] font-medium text-neutral-600">
          <span className="rounded-md bg-neutral-100 px-2 py-0.5">
            {formatKm(car.kilometersDriven)}
          </span>
          <span className="rounded-md bg-neutral-100 px-2 py-0.5">{car.fuelType}</span>
          <span className="rounded-md bg-neutral-100 px-2 py-0.5">{car.transmission}</span>
          <span className="rounded-md bg-neutral-100 px-2 py-0.5">{car.ownership}</span>
        </div>

        <div className="mt-4 flex items-end justify-between border-t border-neutral-100 pt-3">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-extrabold tracking-tight text-neutral-900">
                {formatLakh(car.price)}
              </span>
              {hasSavings && (
                <span className="text-xs text-neutral-400 line-through">
                  {formatLakh(car.originalPrice)}
                </span>
              )}
            </div>
            <p className="text-[11px] text-neutral-500">
              {emi ? `EMI from ${emi}/mo*` : formatINR(car.price)}
            </p>
          </div>

          <Link
            to={carUrl}
            className="inline-flex items-center gap-1 rounded-lg bg-neutral-900 px-3 py-1.5 text-xs font-semibold text-white transition group-hover:bg-orange-600"
          >
            View
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-2.5 flex items-center gap-1 text-[10px] text-neutral-400">
          <MapPin className="h-3 w-3 text-neutral-400" />
          <span>Narula Cars Hub · Karol Bagh, Delhi</span>
        </div>
      </div>
    </article>
  );
}

export default memo(CarCard);
