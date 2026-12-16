import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const DEFAULT_SETTINGS = {
  businessName: 'NARULA CARS',
  logo: '/narula-cars-logo.jpg',
  phone: '+91 88603 07854',
  whatsapp: '+91 88603 07854',
  email: 'contact@narulacars.com',
  address:
    'outside street no 22 corner, near Ajmal khan park, Block A, Karol Bagh, New Delhi, Delhi, 110005',
  plusCode: 'M52X+28 New Delhi, Delhi',
  directionsUrl:
    'https://www.google.com/maps/dir/?api=1&destination=NARULA+CARS,+outside+street+no+22+corner,+near+Ajmal+khan+park,+Block+A,+Karol+Bagh,+New+Delhi,+Delhi+110005',
  openingHours: 'Tue–Sun: 10:00 AM – 8:00 PM | Mon: Closed',
  servicesSummary:
    'Used car sales, exchange services, finance facility, insurance facility, in-store shopping & delivery.',
  description:
    'NARULA CARS is a trusted pre-owned car dealership in Karol Bagh, New Delhi providing multi-point inspected sales, exchange services, finance & insurance facilities, and complete RTO ownership transfer.',
  rtoSettings: {
    rtoAssistanceEnabled: true,
    supportedStates: ['Delhi (DL)', 'Haryana (HR)', 'Uttar Pradesh (UP)', 'Maharashtra (MH)', 'Punjab (PB)'],
    standardRtoFeeNote: 'Complete RC transfer, NOC, and hypothecation removal handled end-to-end.',
    nocAssistance: true,
  },
  socialLinks: {
    instagram: '',
    facebook: '',
    youtube: '',
  },
};

const SettingsContext = createContext(null);

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  const fetchSettings = useCallback(async () => {
    try {
      const { data } = await api.get('/settings');
      if (data?.settings) {
        setSettings((prev) => ({
          ...prev,
          ...data.settings,
          rtoSettings: { ...prev.rtoSettings, ...(data.settings.rtoSettings || {}) },
          socialLinks: { ...prev.socialLinks, ...(data.settings.socialLinks || {}) },
        }));
      }
    } catch {
      // Fall back cleanly to default dealership settings when offline/unseeded
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  return (
    <SettingsContext.Provider value={{ settings, setSettings, refreshSettings: fetchSettings, loading }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) {
    throw new Error('useSettings must be used inside SettingsProvider');
  }
  return ctx;
}
