import { useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import { useSettings } from '../context/SettingsContext';

const inputClass =
  'w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 outline-none transition focus:border-neutral-900';

export default function SettingsPage() {
  const { settings, setSettings } = useSettings();
  const [form, setForm] = useState({
    businessName: '',
    logo: '',
    phone: '',
    whatsapp: '',
    email: '',
    address: '',
    plusCode: '',
    directionsUrl: '',
    openingHours: '',
    servicesSummary: '',
    description: '',
    rtoAssistanceEnabled: true,
    nocAssistance: true,
    supportedStatesText: '',
    standardRtoFeeNote: '',
    instagram: '',
    facebook: '',
    youtube: '',
  });
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  useEffect(() => {
    setForm({
      businessName: settings.businessName || '',
      logo: settings.logo || '',
      phone: settings.phone || '',
      whatsapp: settings.whatsapp || '',
      email: settings.email || '',
      address: settings.address || '',
      plusCode: settings.plusCode || '',
      directionsUrl: settings.directionsUrl || '',
      openingHours: settings.openingHours || '',
      servicesSummary: settings.servicesSummary || '',
      description: settings.description || '',
      rtoAssistanceEnabled: settings.rtoSettings?.rtoAssistanceEnabled ?? true,
      nocAssistance: settings.rtoSettings?.nocAssistance ?? true,
      supportedStatesText: (settings.rtoSettings?.supportedStates || []).join(', '),
      standardRtoFeeNote: settings.rtoSettings?.standardRtoFeeNote || '',
      instagram: settings.socialLinks?.instagram || '',
      facebook: settings.socialLinks?.facebook || '',
      youtube: settings.socialLinks?.youtube || '',
    });
  }, [settings]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback({ type: '', text: '' });
    try {
      const payload = {
        businessName: form.businessName,
        logo: form.logo,
        phone: form.phone,
        whatsapp: form.whatsapp,
        email: form.email,
        address: form.address,
        plusCode: form.plusCode,
        directionsUrl: form.directionsUrl,
        openingHours: form.openingHours,
        servicesSummary: form.servicesSummary,
        description: form.description,
        rtoSettings: {
          rtoAssistanceEnabled: form.rtoAssistanceEnabled,
          nocAssistance: form.nocAssistance,
          supportedStates: form.supportedStatesText
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          standardRtoFeeNote: form.standardRtoFeeNote,
        },
        socialLinks: {
          instagram: form.instagram,
          facebook: form.facebook,
          youtube: form.youtube,
        },
      };

      const { data } = await api.put('/settings', payload);
      setSettings(data.settings);
      setFeedback({ type: 'success', text: 'Settings saved.' });
    } catch (err) {
      setFeedback({ type: 'error', text: getErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="border-b border-neutral-200 pb-5">
        <p className="text-xs font-semibold uppercase tracking-widest text-neutral-400">
          Configuration
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-neutral-900">
          Business Settings
        </h1>
      </div>

      {feedback.text && (
        <div
          className={`flex items-center gap-2 rounded-lg border p-3 text-xs ${
            feedback.type === 'error'
              ? 'border-rose-200 bg-rose-50 text-rose-700'
              : 'border-emerald-200 bg-emerald-50 text-emerald-700'
          }`}
        >
          {feedback.type === 'error' ? (
            <AlertCircle className="h-4 w-4 shrink-0" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <section className="rounded-xl border border-neutral-200 bg-white p-6">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-neutral-400">
            Dealership Profile
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-neutral-600">
                Business Name
              </label>
              <input
                type="text"
                value={form.businessName}
                onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-neutral-600">Logo URL</label>
              <input
                type="text"
                value={form.logo}
                onChange={(e) => setForm({ ...form, logo: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-neutral-600">Phone</label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-neutral-600">WhatsApp</label>
              <input
                type="text"
                value={form.whatsapp}
                onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-neutral-600">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-neutral-600">Address</label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-neutral-600">
                Google Maps Plus Code
              </label>
              <input
                type="text"
                value={form.plusCode}
                onChange={(e) => setForm({ ...form, plusCode: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-neutral-600">
                Opening Hours
              </label>
              <input
                type="text"
                value={form.openingHours}
                onChange={(e) => setForm({ ...form, openingHours: e.target.value })}
                className={inputClass}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-neutral-600">
                Google Maps Directions URL
              </label>
              <input
                type="url"
                value={form.directionsUrl}
                onChange={(e) => setForm({ ...form, directionsUrl: e.target.value })}
                className={inputClass}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-neutral-600">
                Services Summary
              </label>
              <input
                type="text"
                value={form.servicesSummary}
                onChange={(e) => setForm({ ...form, servicesSummary: e.target.value })}
                className={inputClass}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-neutral-600">
                About Description
              </label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-neutral-200 bg-white p-6">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-neutral-400">
            RTO Service Options
          </h2>
          <div className="mt-4 space-y-4">
            <div className="flex flex-wrap gap-6">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-neutral-700">
                <input
                  type="checkbox"
                  checked={form.rtoAssistanceEnabled}
                  onChange={(e) => setForm({ ...form, rtoAssistanceEnabled: e.target.checked })}
                  className="h-4 w-4 rounded border-neutral-300 text-neutral-900"
                />
                Showroom RTO Transfer Support
              </label>
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-neutral-700">
                <input
                  type="checkbox"
                  checked={form.nocAssistance}
                  onChange={(e) => setForm({ ...form, nocAssistance: e.target.checked })}
                  className="h-4 w-4 rounded border-neutral-300 text-neutral-900"
                />
                Inter-State NOC Assistance
              </label>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-neutral-600">
                Supported RTO States (comma-separated)
              </label>
              <input
                type="text"
                value={form.supportedStatesText}
                onChange={(e) => setForm({ ...form, supportedStatesText: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-neutral-600">
                RTO Service Note
              </label>
              <input
                type="text"
                value={form.standardRtoFeeNote}
                onChange={(e) => setForm({ ...form, standardRtoFeeNote: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>
        </section>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-neutral-900 px-5 py-2 text-xs font-medium text-white transition hover:bg-orange-600 disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </form>
    </div>
  );
}
