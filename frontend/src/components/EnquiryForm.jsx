import { useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import api, { getErrorMessage } from '../services/api';

export default function EnquiryForm({ car = null, cars = [], prefillMessage = '', onSuccess }) {
  const [form, setForm] = useState({
    customerName: '',
    phone: '',
    email: '',
    carId: car?._id || '',
    message: car
      ? `Hi, I am interested in the ${car.manufacturingYear} ${car.brand} ${car.model} (${car.variant}). Please share more details.`
      : '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (prefillMessage) {
      setForm((prev) => ({
        ...prev,
        message: prefillMessage,
      }));
    }
  }, [prefillMessage]);

  useEffect(() => {
    if (car?._id) {
      setForm((prev) => ({
        ...prev,
        carId: car._id,
        message:
          prev.message ||
          `Hi, I am interested in the ${car.manufacturingYear} ${car.brand} ${car.model} (${car.variant}). Please share more details.`,
      }));
    }
  }, [car]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitted(false);

    if (!form.customerName.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (!/^[+\d\s-]{8,15}$/.test(form.phone.trim())) {
      setError('Please enter a valid phone number.');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/enquiries', {
        customerName: form.customerName.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        carId: form.carId || undefined,
        message: form.message.trim() || 'Interested in vehicle details and test drive.',
      });
      setSubmitted(true);
      setForm({
        customerName: '',
        phone: '',
        email: '',
        carId: car?._id || '',
        message: '',
      });
      if (onSuccess) onSuccess();
    } catch (err) {
      setError(getErrorMessage(err, 'Could not submit your enquiry. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {submitted && (
        <div className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-800">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          <div>
            <p className="font-semibold">Enquiry submitted</p>
            <p className="mt-0.5 text-emerald-700">
              Our dealership team will contact you shortly.
            </p>
          </div>
        </div>
      )}

      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div>
        <label className="mb-1 block text-xs font-medium text-neutral-600">Full Name *</label>
        <input
          type="text"
          value={form.customerName}
          onChange={(e) => setForm({ ...form, customerName: e.target.value })}
          placeholder="Your name"
          className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 outline-none transition focus:border-neutral-900"
          required
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-neutral-600">Phone *</label>
          <input
            type="tel"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="+91 98XXXXXXXX"
            className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 outline-none transition focus:border-neutral-900"
            required
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-neutral-600">
            Email (Optional)
          </label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="you@example.com"
            className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 outline-none transition focus:border-neutral-900"
          />
        </div>
      </div>

      {!car && cars.length > 0 && (
        <div>
          <label className="mb-1 block text-xs font-medium text-neutral-600">
            Interested Car (Optional)
          </label>
          <select
            value={form.carId}
            onChange={(e) => setForm({ ...form, carId: e.target.value })}
            className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 outline-none transition focus:border-neutral-900"
          >
            <option value="">General Enquiry</option>
            {cars.map((item) => (
              <option key={item._id} value={item._id}>
                {item.manufacturingYear} {item.brand} {item.model} — {item.variant}
              </option>
            ))}
          </select>
        </div>
      )}

      <div>
        <label className="mb-1 block text-xs font-medium text-neutral-600">Message</label>
        <textarea
          rows={3}
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          placeholder="Test drive, RTO transfer, or loan enquiry..."
          className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 outline-none transition focus:border-neutral-900"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-lg bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-orange-600 disabled:opacity-60"
      >
        {submitting ? 'Submitting...' : 'Submit Enquiry'}
      </button>
    </form>
  );
}
