export const FALLBACK_CAR_IMAGE = '/cars/hyundai-creta.jpg';

export function formatINR(amount) {
  if (amount === undefined || amount === null || Number.isNaN(Number(amount))) {
    return 'Price on Request';
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(amount));
}

export function formatLakh(amount) {
  const num = Number(amount);
  if (!num || Number.isNaN(num)) return 'Price on Request';
  if (num >= 10000000) {
    return `₹${(num / 10000000).toFixed(2)} Cr`;
  }
  if (num >= 100000) {
    return `₹${(num / 100000).toFixed(2)} Lakh`;
  }
  return formatINR(num);
}

export function estimateMonthlyEMI(price, annualRate = 10.25, months = 60, ltv = 0.8) {
  const p = Number(price) * ltv;
  if (!p || Number.isNaN(p) || p <= 0) return null;
  const r = annualRate / 12 / 100;
  const factor = Math.pow(1 + r, months);
  const emi = Math.round((p * r * factor) / (factor - 1));
  return formatINR(emi);
}

export function formatKm(km) {
  if (km === undefined || km === null || Number.isNaN(Number(km))) {
    return 'N/A';
  }
  return `${new Intl.NumberFormat('en-IN').format(Number(km))} km`;
}

export function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function buildWhatsAppUrl(phone, message) {
  const cleaned = String(phone || '').replace(/[^\d]/g, '');
  const number = cleaned.length === 10 ? `91${cleaned}` : cleaned;
  const text = encodeURIComponent(
    message || 'Hello NARULACARS, I would like to enquire about a car.'
  );
  return `https://wa.me/${number}?text=${text}`;
}

export function getCarUrl(car) {
  if (!car) return '/cars';
  return `/cars/${car.slug || car._id}`;
}

const BACKEND_ORIGIN = /^https?:\/\//i.test(import.meta.env.VITE_API_URL || '')
  ? import.meta.env.VITE_API_URL.replace(/\/api\/?$/i, '')
  : '';

export function optimizeImageUrl(url, width = 800) {
  if (!url) return FALLBACK_CAR_IMAGE;
  // Automatically apply WebP/AVIF & quality optimization for Cloudinary CDN assets
  if (url.includes('res.cloudinary.com') && url.includes('/upload/') && !url.includes('f_auto')) {
    return url.replace('/upload/', `/upload/f_auto,q_auto,w_${width},c_limit/`);
  }
  // Prefix backend-served relative upload URLs when frontend & backend live on separate origins (e.g. Vercel + Render)
  if (BACKEND_ORIGIN && (url.startsWith('/api/uploads/') || url.startsWith('/uploads/'))) {
    return `${BACKEND_ORIGIN}${url}`;
  }
  return url;
}

export function getCarPrimaryImage(car, width = 800) {
  if (car?.images?.length > 0 && car.images[0]?.url) {
    return optimizeImageUrl(car.images[0].url, width);
  }
  return FALLBACK_CAR_IMAGE;
}

export const RTO_STATUS_LABELS = {
  included: 'RTO Transfer Included',
  extra_charges: 'RTO Transfer Available (Extra)',
  noc_ready: 'NOC Ready for Transfer',
  pending: 'RTO Processing',
};
