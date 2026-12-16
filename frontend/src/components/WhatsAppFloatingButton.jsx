import { MessageCircle } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { buildWhatsAppUrl } from '../utils/formatters';

export default function WhatsAppFloatingButton() {
  const { settings } = useSettings();
  const url = buildWhatsAppUrl(
    settings.whatsapp || settings.phone,
    'Hello NARULACARS, I would like information about your pre-owned cars.'
  );

  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-4 py-2.5 text-xs font-semibold text-neutral-900 shadow-sm transition hover:border-neutral-900"
    >
      <MessageCircle className="h-4 w-4 text-emerald-600" />
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
}
