import { createContext, useCallback, useContext, useEffect, useState } from 'react';

const SHORTLIST_KEY = 'narulacars_shortlist_v1';
const ShortlistContext = createContext(null);

function readStoredShortlist() {
  try {
    const raw = localStorage.getItem(SHORTLIST_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function ShortlistProvider({ children }) {
  const [shortlist, setShortlist] = useState(readStoredShortlist);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(SHORTLIST_KEY, JSON.stringify(shortlist));
    } catch {
      // Ignore storage quota errors
    }
  }, [shortlist]);

  const isShortlisted = useCallback(
    (carId) => shortlist.some((item) => item._id === carId),
    [shortlist]
  );

  const toggleShortlist = useCallback((car) => {
    if (!car?._id) return;
    setShortlist((prev) => {
      const exists = prev.some((item) => item._id === car._id);
      if (exists) {
        return prev.filter((item) => item._id !== car._id);
      }
      const compact = {
        _id: car._id,
        slug: car.slug,
        brand: car.brand,
        model: car.model,
        variant: car.variant,
        manufacturingYear: car.manufacturingYear,
        price: car.price,
        kilometersDriven: car.kilometersDriven,
        fuelType: car.fuelType,
        transmission: car.transmission,
        ownership: car.ownership,
        priceNegotiable: car.priceNegotiable,
        images: car.images?.slice(0, 1) || [],
      };
      return [compact, ...prev].slice(0, 12);
    });
  }, []);

  const removeFromShortlist = useCallback((carId) => {
    setShortlist((prev) => prev.filter((item) => item._id !== carId));
  }, []);

  const clearShortlist = useCallback(() => {
    setShortlist([]);
  }, []);

  return (
    <ShortlistContext.Provider
      value={{
        shortlist,
        count: shortlist.length,
        drawerOpen,
        setDrawerOpen,
        isShortlisted,
        toggleShortlist,
        removeFromShortlist,
        clearShortlist,
      }}
    >
      {children}
    </ShortlistContext.Provider>
  );
}

export function useShortlist() {
  const ctx = useContext(ShortlistContext);
  if (!ctx) {
    throw new Error('useShortlist must be used inside ShortlistProvider');
  }
  return ctx;
}
