import { useEffect, useState } from 'react';
import { useSettings } from '../context/SettingsContext';

const INTRO_SESSION_KEY = 'narulacars_intro_seen';

export default function IntroTransition() {
  const { settings } = useSettings();
  const [phase, setPhase] = useState(() => {
    if (typeof window === 'undefined') return 'done';
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced || sessionStorage.getItem(INTRO_SESSION_KEY)) {
      return 'done';
    }
    return 'entering';
  });

  useEffect(() => {
    if (phase === 'done') return;

    const exitTimer = setTimeout(() => {
      setPhase('exiting');
    }, 850);

    const doneTimer = setTimeout(() => {
      sessionStorage.setItem(INTRO_SESSION_KEY, '1');
      setPhase('done');
    }, 1350);

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(doneTimer);
    };
  }, [phase]);

  if (phase === 'done') return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#D81B23] transition-all duration-500 ease-out ${
        phase === 'exiting' ? 'pointer-events-none -translate-y-full opacity-0' : 'translate-y-0 opacity-100'
      }`}
    >
      <div className="animate-intro-logo flex flex-col items-center px-6 text-center">
        <img
          src={settings.logo || '/narula-cars-logo.jpg'}
          alt={settings.businessName || 'NARULA CARS'}
          width="240"
          height="135"
          className="h-32 w-auto rounded-xl object-contain sm:h-40"
        />
        <div className="mt-5 h-0.5 w-36 overflow-hidden rounded-full bg-white/25">
          <div className="animate-intro-bar h-full w-full bg-white" />
        </div>
        <p className="mt-3 text-[11px] font-medium uppercase tracking-[0.25em] text-white/90">
          Certified Pre-Owned Showroom
        </p>
      </div>
    </div>
  );
}
