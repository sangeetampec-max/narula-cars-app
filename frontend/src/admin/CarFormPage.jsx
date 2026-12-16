import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Upload, X, AlertCircle, CheckCircle2, ArrowLeft, Star, Link2 } from 'lucide-react';
import api, { getErrorMessage } from '../services/api';

const QUICK_FEATURES = [
  'Sunroof',
  'Alloy Wheels',
  'Reverse Parking Camera',
  '360° Camera',
  'Cruise Control',
  'Apple CarPlay / Android Auto',
  'Push Button Start',
  '6 Airbags',
  'ABS with EBD',
  'Automatic Climate Control',
  'Leather Seats',
  'ADAS',
];

const INITIAL_FORM = {
  brand: '',
  model: '',
  variant: '',
  bodyType: 'SUV',
  manufacturingYear: new Date().getFullYear(),
  registrationYear: new Date().getFullYear(),
  price: '',
  originalPrice: '',
  priceNegotiable: true,
  financeAvailable: true,
  isFeatured: false,
  fuelType: 'Petrol',
  transmission: 'Manual',
  kilometersDriven: '',
  seatingCapacity: 5,
  engineCapacity: '',
  color: '',
  ownership: '1st Owner',
  insuranceType: 'Comprehensive',
  insuranceValidTill: '',
  tyreCondition: 'Good (70-85%)',
  accidentalHistory: 'Non-Accidental',
  serviceHistoryAvailable: true,
  spareKeyAvailable: true,
  warrantyAvailable: false,
  warrantyDetails: '',
  registrationNumber: '',
  rtoCode: 'DL-01',
  rtoCity: 'New Delhi',
  rtoState: 'Delhi',
  rtoTransferAvailable: true,
  rtoTransferStatus: 'included',
  rtoChargesEstimate: '',
  description: '',
  features: '',
  status: 'available',
  images: [],
};

const inputClass =
  'w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 outline-none transition focus:border-neutral-900';
const labelClass = 'mb-1 block text-xs font-medium text-neutral-600';
const sectionTitleClass = 'text-xs font-semibold uppercase tracking-widest text-neutral-400';

export default function CarFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(INITIAL_FORM);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (!isEdit) return;
    let active = true;
    api
      .get(`/cars/${id}`)
      .then(({ data }) => {
        if (active && data.car) {
          const c = data.car;
          setForm({
            brand: c.brand || '',
            model: c.model || '',
            variant: c.variant || '',
            bodyType: c.bodyType || 'SUV',
            manufacturingYear: c.manufacturingYear || new Date().getFullYear(),
            registrationYear: c.registrationYear || c.manufacturingYear || new Date().getFullYear(),
            price: c.price ?? '',
            originalPrice: c.originalPrice ?? '',
            priceNegotiable: c.priceNegotiable ?? true,
            financeAvailable: c.financeAvailable ?? true,
            isFeatured: c.isFeatured ?? false,
            fuelType: c.fuelType || 'Petrol',
            transmission: c.transmission || 'Manual',
            kilometersDriven: c.kilometersDriven ?? '',
            seatingCapacity: c.seatingCapacity ?? 5,
            engineCapacity: c.engineCapacity || '',
            color: c.color || '',
            ownership: c.ownership || '1st Owner',
            insuranceType: c.insuranceType || 'Comprehensive',
            insuranceValidTill: c.insuranceValidTill || '',
            tyreCondition: c.tyreCondition || 'Good (70-85%)',
            accidentalHistory: c.accidentalHistory || 'Non-Accidental',
            serviceHistoryAvailable: c.serviceHistoryAvailable ?? true,
            spareKeyAvailable: c.spareKeyAvailable ?? true,
            warrantyAvailable: c.warrantyAvailable ?? false,
            warrantyDetails: c.warrantyDetails || '',
            registrationNumber: c.registrationNumber || '',
            rtoCode: c.rtoCode || '',
            rtoCity: c.rtoCity || '',
            rtoState: c.rtoState || '',
            rtoTransferAvailable: c.rtoTransferAvailable ?? true,
            rtoTransferStatus: c.rtoTransferStatus || 'included',
            rtoChargesEstimate: c.rtoChargesEstimate ?? '',
            description: c.description || '',
            features: Array.isArray(c.features) ? c.features.join(', ') : '',
            status: c.status || 'available',
            images: c.images || [],
          });
        }
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, 'Could not load car details.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, isEdit]);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const parsedFeatureList = form.features
    .split(',')
    .map((f) => f.trim())
    .filter(Boolean);

  const toggleQuickFeature = (feature) => {
    const exists = parsedFeatureList.some((f) => f.toLowerCase() === feature.toLowerCase());
    const nextList = exists
      ? parsedFeatureList.filter((f) => f.toLowerCase() !== feature.toLowerCase())
      : [...parsedFeatureList, feature];
    handleChange('features', nextList.join(', '));
  };

  const compressImage = (file) =>
    new Promise((resolve) => {
      if (!file.type.startsWith('image/')) return resolve(file);
      const img = new Image();
      const objectUrl = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(objectUrl);
        const maxWidth = 1600;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve(file);
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => {
            if (!blob || blob.size >= file.size) return resolve(file);
            const baseName = file.name.replace(/\.[^.]+$/, '') || 'car-photo';
            resolve(new File([blob], `${baseName}.webp`, { type: 'image/webp' }));
          },
          'image/webp',
          0.82
        );
      };
      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        resolve(file);
      };
      img.src = objectUrl;
    });

  const handleImageUpload = async (e) => {
    const rawFiles = Array.from(e.target.files || []);
    if (rawFiles.length === 0) return;

    setError('');
    setUploading(true);
    setUploadProgress(0);

    try {
      const compressedFiles = await Promise.all(rawFiles.map(compressImage));
      const formData = new FormData();
      compressedFiles.forEach((file) => formData.append('images', file));

      const { data } = await api.post('/uploads', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (evt) => {
          if (evt.total) {
            setUploadProgress(Math.round((evt.loaded * 100) / evt.total));
          }
        },
      });
      setForm((prev) => ({
        ...prev,
        images: [...prev.images, ...(data.images || [])],
      }));
    } catch (err) {
      setError(getErrorMessage(err, 'Image upload failed.'));
    } finally {
      setUploading(false);
      setUploadProgress(0);
      e.target.value = '';
    }
  };

  const handleAddImageUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    if (!/^https?:\/\/.+/i.test(trimmed)) {
      setError('Please enter a valid http/https image URL.');
      return;
    }
    setError('');
    setForm((prev) => ({
      ...prev,
      images: [
        ...prev.images,
        { url: trimmed, publicId: `url_${Date.now()}_${prev.images.length}` },
      ],
    }));
    setImageUrlInput('');
  };

  const handleSetCoverImage = (idx) => {
    if (idx === 0) return;
    setForm((prev) => {
      const next = [...prev.images];
      const [selected] = next.splice(idx, 1);
      next.unshift(selected);
      return { ...prev, images: next };
    });
  };

  const handleRemoveImage = async (img) => {
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((item) => item.publicId !== img.publicId),
    }));
    if (
      img.publicId &&
      !img.publicId.startsWith('seed_') &&
      !img.publicId.startsWith('url_')
    ) {
      api.delete(`/uploads/${encodeURIComponent(img.publicId)}`).catch(() => {});
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!form.brand.trim() || !form.model.trim() || !form.variant.trim()) {
      setError('Brand, Model, and Variant are required.');
      return;
    }
    if (!form.price || Number(form.price) <= 0) {
      setError('Please enter a valid selling price.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...form,
        manufacturingYear: Number(form.manufacturingYear),
        registrationYear: Number(form.registrationYear || form.manufacturingYear),
        price: Number(form.price),
        originalPrice: form.originalPrice ? Number(form.originalPrice) : null,
        kilometersDriven: Number(form.kilometersDriven),
        seatingCapacity: Number(form.seatingCapacity || 5),
        rtoChargesEstimate: form.rtoChargesEstimate ? Number(form.rtoChargesEstimate) : 0,
      };

      if (isEdit) {
        await api.put(`/cars/${id}`, payload);
        setSuccess('Car updated successfully.');
      } else {
        await api.post('/cars', payload);
        setSuccess('New car added to inventory.');
      }
      setTimeout(() => navigate('/owner/inventory'), 700);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not save car details.'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="h-80 animate-pulse rounded-xl bg-neutral-200" />;
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="border-b border-neutral-200 pb-5">
        <button
          type="button"
          onClick={() => navigate('/owner/inventory')}
          className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 hover:text-neutral-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Manage Cars
        </button>
        <h1 className="text-2xl font-bold tracking-tight text-neutral-900">
          {isEdit ? 'Edit Car' : 'Add New Car'}
        </h1>
        <p className="mt-1 text-xs text-neutral-500">
          Updates are saved to the database and reflected on the website immediately.
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-700">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* 1. Basic Information */}
        <section className="rounded-xl border border-neutral-200 bg-white p-6">
          <h2 className={sectionTitleClass}>1. Basic Information</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className={labelClass}>Brand *</label>
              <input
                type="text"
                value={form.brand}
                onChange={(e) => handleChange('brand', e.target.value)}
                placeholder="e.g. Hyundai"
                required
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Model *</label>
              <input
                type="text"
                value={form.model}
                onChange={(e) => handleChange('model', e.target.value)}
                placeholder="e.g. Creta"
                required
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Variant *</label>
              <input
                type="text"
                value={form.variant}
                onChange={(e) => handleChange('variant', e.target.value)}
                placeholder="e.g. SX (O) Turbo"
                required
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Body Type</label>
              <select
                value={form.bodyType}
                onChange={(e) => handleChange('bodyType', e.target.value)}
                className={inputClass}
              >
                <option value="SUV">SUV</option>
                <option value="Sedan">Sedan</option>
                <option value="Hatchback">Hatchback</option>
                <option value="MUV / MPV">MUV / MPV</option>
                <option value="Luxury">Luxury</option>
                <option value="Coupe">Coupe</option>
                <option value="EV">EV</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Manufacturing Year *</label>
              <input
                type="number"
                min="1995"
                max={new Date().getFullYear() + 1}
                value={form.manufacturingYear}
                onChange={(e) => handleChange('manufacturingYear', e.target.value)}
                required
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Registration Year</label>
              <input
                type="number"
                min="1995"
                max={new Date().getFullYear() + 1}
                value={form.registrationYear}
                onChange={(e) => handleChange('registrationYear', e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Availability</label>
              <select
                value={form.status}
                onChange={(e) => handleChange('status', e.target.value)}
                className={inputClass}
              >
                <option value="available">Available</option>
                <option value="reserved">Reserved</option>
                <option value="sold">Sold</option>
              </select>
            </div>
            <div className="flex items-end pb-2 sm:col-span-2">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-neutral-700">
                <input
                  type="checkbox"
                  checked={form.isFeatured}
                  onChange={(e) => handleChange('isFeatured', e.target.checked)}
                  className="h-4 w-4 rounded border-neutral-300 text-neutral-900 focus:ring-0"
                />
                Feature on Homepage
              </label>
            </div>
          </div>
        </section>

        {/* 2. Pricing */}
        <section className="rounded-xl border border-neutral-200 bg-white p-6">
          <h2 className={sectionTitleClass}>2. Pricing &amp; Finance</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Selling Price (₹) *</label>
              <input
                type="number"
                min="10000"
                value={form.price}
                onChange={(e) => handleChange('price', e.target.value)}
                placeholder="950000"
                required
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Original Price (₹, Optional)</label>
              <input
                type="number"
                min="0"
                value={form.originalPrice}
                onChange={(e) => handleChange('originalPrice', e.target.value)}
                placeholder="1250000"
                className={inputClass}
              />
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-6">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-neutral-700">
              <input
                type="checkbox"
                checked={form.priceNegotiable}
                onChange={(e) => handleChange('priceNegotiable', e.target.checked)}
                className="h-4 w-4 rounded border-neutral-300 text-neutral-900"
              />
              Price Negotiable
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-neutral-700">
              <input
                type="checkbox"
                checked={form.financeAvailable}
                onChange={(e) => handleChange('financeAvailable', e.target.checked)}
                className="h-4 w-4 rounded border-neutral-300 text-neutral-900"
              />
              EMI / Bank Finance Available
            </label>
          </div>
        </section>

        {/* 3. Vehicle Details */}
        <section className="rounded-xl border border-neutral-200 bg-white p-6">
          <h2 className={sectionTitleClass}>3. Vehicle Details</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className={labelClass}>Fuel Type *</label>
              <select
                value={form.fuelType}
                onChange={(e) => handleChange('fuelType', e.target.value)}
                className={inputClass}
              >
                <option value="Petrol">Petrol</option>
                <option value="Diesel">Diesel</option>
                <option value="CNG">CNG</option>
                <option value="Electric">Electric</option>
                <option value="Hybrid">Hybrid</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Transmission *</label>
              <select
                value={form.transmission}
                onChange={(e) => handleChange('transmission', e.target.value)}
                className={inputClass}
              >
                <option value="Manual">Manual</option>
                <option value="Automatic">Automatic</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Kilometers Driven *</label>
              <input
                type="number"
                min="0"
                value={form.kilometersDriven}
                onChange={(e) => handleChange('kilometersDriven', e.target.value)}
                placeholder="28000"
                required
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Color *</label>
              <input
                type="text"
                value={form.color}
                onChange={(e) => handleChange('color', e.target.value)}
                placeholder="Pearl White"
                required
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Ownership *</label>
              <select
                value={form.ownership}
                onChange={(e) => handleChange('ownership', e.target.value)}
                className={inputClass}
              >
                <option value="1st Owner">1st Owner</option>
                <option value="2nd Owner">2nd Owner</option>
                <option value="3rd Owner">3rd Owner</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Seating Capacity</label>
              <select
                value={form.seatingCapacity}
                onChange={(e) => handleChange('seatingCapacity', e.target.value)}
                className={inputClass}
              >
                <option value="4">4 Seater</option>
                <option value="5">5 Seater</option>
                <option value="6">6 Seater</option>
                <option value="7">7 Seater</option>
                <option value="8">8 Seater</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Engine / Battery</label>
              <input
                type="text"
                value={form.engineCapacity}
                onChange={(e) => handleChange('engineCapacity', e.target.value)}
                placeholder="e.g. 1497 cc"
                className={inputClass}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>Registration Number (Private)</label>
              <input
                type="text"
                value={form.registrationNumber}
                onChange={(e) => handleChange('registrationNumber', e.target.value)}
                placeholder="DL-01-AB-1234"
                className={`${inputClass} uppercase`}
              />
            </div>
          </div>
        </section>

        {/* 4. Condition, Insurance & Warranty */}
        <section className="rounded-xl border border-neutral-200 bg-white p-6">
          <h2 className={sectionTitleClass}>4. Condition, Insurance &amp; Warranty</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className={labelClass}>Insurance Type</label>
              <select
                value={form.insuranceType}
                onChange={(e) => handleChange('insuranceType', e.target.value)}
                className={inputClass}
              >
                <option value="Comprehensive">Comprehensive</option>
                <option value="Zero Depreciation">Zero Depreciation</option>
                <option value="Third Party">Third Party</option>
                <option value="Expired">Expired</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Valid Till</label>
              <input
                type="text"
                value={form.insuranceValidTill}
                onChange={(e) => handleChange('insuranceValidTill', e.target.value)}
                placeholder="Dec 2027"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Tyre Condition</label>
              <select
                value={form.tyreCondition}
                onChange={(e) => handleChange('tyreCondition', e.target.value)}
                className={inputClass}
              >
                <option value="New (90%+)">New (90%+)</option>
                <option value="Good (70-85%)">Good (70-85%)</option>
                <option value="Average (50-70%)">Average (50-70%)</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Accidental History</label>
              <select
                value={form.accidentalHistory}
                onChange={(e) => handleChange('accidentalHistory', e.target.value)}
                className={inputClass}
              >
                <option value="Non-Accidental">Non-Accidental</option>
                <option value="Minor Touch-up">Minor Touch-up</option>
              </select>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-6">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-neutral-700">
              <input
                type="checkbox"
                checked={form.serviceHistoryAvailable}
                onChange={(e) => handleChange('serviceHistoryAvailable', e.target.checked)}
                className="h-4 w-4 rounded border-neutral-300 text-neutral-900"
              />
              Service History Available
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-neutral-700">
              <input
                type="checkbox"
                checked={form.spareKeyAvailable}
                onChange={(e) => handleChange('spareKeyAvailable', e.target.checked)}
                className="h-4 w-4 rounded border-neutral-300 text-neutral-900"
              />
              Spare Key Available
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-neutral-700">
              <input
                type="checkbox"
                checked={form.warrantyAvailable}
                onChange={(e) => handleChange('warrantyAvailable', e.target.checked)}
                className="h-4 w-4 rounded border-neutral-300 text-neutral-900"
              />
              Warranty Included
            </label>
          </div>

          {form.warrantyAvailable && (
            <div className="mt-3">
              <label className={labelClass}>Warranty Details</label>
              <input
                type="text"
                value={form.warrantyDetails}
                onChange={(e) => handleChange('warrantyDetails', e.target.value)}
                placeholder="6 Months / 10,000 km Engine & Gearbox"
                className={inputClass}
              />
            </div>
          )}
        </section>

        {/* 5. RTO Details */}
        <section className="rounded-xl border border-neutral-200 bg-white p-6">
          <h2 className={sectionTitleClass}>5. RTO Details &amp; Transfer</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className={labelClass}>RTO Code</label>
              <input
                type="text"
                value={form.rtoCode}
                onChange={(e) => handleChange('rtoCode', e.target.value)}
                placeholder="DL-01"
                className={`${inputClass} uppercase`}
              />
            </div>
            <div>
              <label className={labelClass}>RTO City</label>
              <input
                type="text"
                value={form.rtoCity}
                onChange={(e) => handleChange('rtoCity', e.target.value)}
                placeholder="New Delhi"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>RTO State</label>
              <input
                type="text"
                value={form.rtoState}
                onChange={(e) => handleChange('rtoState', e.target.value)}
                placeholder="Delhi"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Transfer Option</label>
              <select
                value={form.rtoTransferStatus}
                onChange={(e) => handleChange('rtoTransferStatus', e.target.value)}
                className={inputClass}
              >
                <option value="included">RTO Transfer Included</option>
                <option value="extra_charges">RTO Transfer Available (Extra)</option>
                <option value="noc_ready">NOC Ready</option>
                <option value="pending">Processing</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Est. RTO Charges (₹)</label>
              <input
                type="number"
                min="0"
                value={form.rtoChargesEstimate}
                onChange={(e) => handleChange('rtoChargesEstimate', e.target.value)}
                placeholder="0"
                className={inputClass}
              />
            </div>
            <div className="flex items-end pb-2">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-neutral-700">
                <input
                  type="checkbox"
                  checked={form.rtoTransferAvailable}
                  onChange={(e) => handleChange('rtoTransferAvailable', e.target.checked)}
                  className="h-4 w-4 rounded border-neutral-300 text-neutral-900"
                />
                Showroom RTO Assistance
              </label>
            </div>
          </div>
        </section>

        {/* 6. Description & Features */}
        <section className="rounded-xl border border-neutral-200 bg-white p-6">
          <h2 className={sectionTitleClass}>6. Description &amp; Features</h2>
          <div className="mt-4 space-y-4">
            <div>
              <label className={labelClass}>Description</label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => handleChange('description', e.target.value)}
                placeholder="Condition, service history, highlights..."
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Quick Features</label>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_FEATURES.map((feat) => {
                  const selected = parsedFeatureList.some(
                    (f) => f.toLowerCase() === feat.toLowerCase()
                  );
                  return (
                    <button
                      key={feat}
                      type="button"
                      onClick={() => toggleQuickFeature(feat)}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                        selected
                          ? 'bg-neutral-900 text-white'
                          : 'border border-neutral-200 bg-white text-neutral-600 hover:border-neutral-400'
                      }`}
                    >
                      {selected ? `✓ ${feat}` : feat}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className={labelClass}>All Features (comma-separated)</label>
              <input
                type="text"
                value={form.features}
                onChange={(e) => handleChange('features', e.target.value)}
                placeholder="Sunroof, Reverse Camera, 6 Airbags"
                className={inputClass}
              />
            </div>
          </div>
        </section>

        {/* 7. Images */}
        <section className="rounded-xl border border-neutral-200 bg-white p-6">
          <h2 className={sectionTitleClass}>7. Photographs</h2>
          <div className="mt-4 space-y-4">
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-neutral-300 bg-[#FAFAFA] p-6 text-center transition hover:border-neutral-900">
              <Upload className="h-6 w-6 text-neutral-500" />
              <span className="mt-2 text-xs font-medium text-neutral-900">
                Upload photographs (JPG, PNG, WEBP)
              </span>
              <span className="mt-0.5 text-[11px] text-neutral-400">
                Auto-compressed to WebP &amp; stored in MongoDB Atlas (up to 10 photos per batch)
              </span>
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageUpload}
                className="hidden"
              />
            </label>

            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative flex-1">
                <Link2 className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-neutral-400" />
                <input
                  type="url"
                  value={imageUrlInput}
                  onChange={(e) => setImageUrlInput(e.target.value)}
                  placeholder="Or paste an image URL (https://...)"
                  className="w-full rounded-lg border border-neutral-200 py-2 pl-8 pr-3 text-xs outline-none focus:border-neutral-900"
                />
              </div>
              <button
                type="button"
                onClick={handleAddImageUrl}
                className="rounded-lg border border-neutral-200 bg-white px-4 py-2 text-xs font-medium text-neutral-800 hover:border-neutral-900"
              >
                Add URL
              </button>
            </div>

            {uploading && (
              <div>
                <div className="flex justify-between text-[11px] text-neutral-500">
                  <span>Uploading...</span>
                  <span>{uploadProgress}%</span>
                </div>
                <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-neutral-200">
                  <div
                    className="h-full bg-neutral-900 transition-all"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}

            {form.images.length > 0 && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {form.images.map((img, idx) => (
                  <div
                    key={img.publicId}
                    className="relative aspect-[4/3] overflow-hidden rounded-lg border border-neutral-200"
                  >
                    <img src={img.url} alt="" className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(img)}
                      className="absolute right-1.5 top-1.5 rounded-full bg-black/70 p-1 text-white hover:bg-rose-600"
                      aria-label="Remove image"
                    >
                      <X className="h-3 w-3" />
                    </button>
                    {idx === 0 ? (
                      <span className="absolute bottom-1.5 left-1.5 inline-flex items-center gap-1 rounded bg-neutral-900/90 px-1.5 py-0.5 text-[10px] font-medium text-white">
                        <Star className="h-2.5 w-2.5 fill-current text-orange-400" />
                        Cover
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleSetCoverImage(idx)}
                        className="absolute bottom-1.5 left-1.5 rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-medium text-white hover:bg-orange-600"
                      >
                        Make Cover
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate('/owner/inventory')}
            className="rounded-lg border border-neutral-300 bg-white px-4 py-2 text-xs font-medium text-neutral-700 hover:border-neutral-900"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving || uploading}
            className="rounded-lg bg-neutral-900 px-5 py-2 text-xs font-medium text-white transition hover:bg-orange-600 disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save Car'}
          </button>
        </div>
      </form>
    </div>
  );
}
