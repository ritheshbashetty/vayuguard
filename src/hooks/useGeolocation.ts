'use client';

import { useState, useEffect } from 'react';

interface GeolocationState {
  latitude: number | null;
  longitude: number | null;
  city: string | null;
  error: string | null;
  loading: boolean;
}

export function useGeolocation() {
  const [state, setState] = useState<GeolocationState>({
    latitude: null,
    longitude: null,
    city: null,
    error: null,
    loading: typeof navigator !== 'undefined' && Boolean(navigator.geolocation),
  });

  useEffect(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      return;
    }

    const controller = new AbortController();

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
          setState({ latitude: null, longitude: null, city: null, error: 'Invalid coordinates', loading: false });
          return;
        }
        try {
          const response = await fetch(
            `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(latitude)}&longitude=${encodeURIComponent(longitude)}&localityLanguage=en`,
            { signal: controller.signal }
          );
          const data = await response.json();
          setState({
            latitude,
            longitude,
            city: typeof data?.city === 'string' ? data.city : typeof data?.locality === 'string' ? data.locality : null,
            error: null,
            loading: false,
          });
        } catch {
          if (!controller.signal.aborted) {
            setState({ latitude, longitude, city: null, error: null, loading: false });
          }
        }
      },
      (error) => {
        setState((prev) => ({ ...prev, error: error.message, loading: false }));
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 }
    );

    return () => controller.abort();
  }, []);

  return state;
}
