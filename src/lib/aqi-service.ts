import { AQIData } from '@/types';

const WAQI_BASE_URL = 'https://api.waqi.info';

export async function getAQIByCity(city: string): Promise<AQIData | null> {
  try {
    const token = process.env.WAQI_API_TOKEN || 'demo';
    const response = await fetch(
      `${WAQI_BASE_URL}/feed/${encodeURIComponent(city)}/?token=${encodeURIComponent(token)}`,
      { next: { revalidate: 300 } }
    );
    const data = await response.json();

    if (data.status === 'ok' && typeof data.data?.aqi === 'number') {
      return {
        aqi: data.data.aqi,
        city: data.data.city?.name || city,
        station: data.data.city?.name || city,
        dominentPol: data.data.dominentpol || 'pm25',
        time: data.data.time?.s || new Date().toISOString(),
        iaqi: data.data.iaqi || {},
        forecast: data.data.forecast,
      };
    }
    return null;
  } catch (error) {
    console.error('WAQI API error:', error);
    return null;
  }
}

export async function getAQIByCoords(lat: number, lng: number): Promise<AQIData | null> {
  try {
    const token = process.env.WAQI_API_TOKEN || 'demo';
    const response = await fetch(
      `${WAQI_BASE_URL}/feed/geo:${lat};${lng}/?token=${encodeURIComponent(token)}`,
      { next: { revalidate: 300 } }
    );
    const data = await response.json();

    if (data.status === 'ok' && typeof data.data?.aqi === 'number') {
      return {
        aqi: data.data.aqi,
        city: data.data.city?.name || `${lat.toFixed(2)}, ${lng.toFixed(2)}`,
        station: data.data.city?.name || 'Unknown Station',
        dominentPol: data.data.dominentpol || 'pm25',
        time: data.data.time?.s || new Date().toISOString(),
        iaqi: data.data.iaqi || {},
        forecast: data.data.forecast,
      };
    }
    return null;
  } catch (error) {
    console.error('WAQI API error:', error);
    return null;
  }
}

export async function searchStations(keyword: string): Promise<Array<{ name: string; aqi: number; uid: number }>> {
  try {
    const token = process.env.WAQI_API_TOKEN || 'demo';
    const response = await fetch(
      `${WAQI_BASE_URL}/search/?keyword=${encodeURIComponent(keyword)}&token=${encodeURIComponent(token)}`
    );
    const data = await response.json();

    if (data.status === 'ok' && Array.isArray(data.data)) {
      return data.data.slice(0, 15).map((station: { station?: { name?: string }; aqi?: string; uid: number }) => ({
        name: station.station?.name || 'Unknown',
        aqi: parseInt(station.aqi || '0', 10) || 0,
        uid: station.uid,
      }));
    }
    return [];
  } catch (error) {
    console.error('Station search error:', error);
    return [];
  }
}

/**
 * Deterministic fallback AQI & 7-day winter smog forecast data for demo/offline resilience.
 */
export function getDemoAQIData(city: string): AQIData {
  const demoAQIs: Record<string, number> = {
    delhi: 285,
    beijing: 165,
    lahore: 320,
    mumbai: 145,
    kolkata: 198,
    dhaka: 210,
    london: 42,
    'new york': 55,
    karachi: 240,
    chengdu: 130,
  };

  const normalized = city.trim().toLowerCase();
  const aqi = demoAQIs[normalized] ?? 150;
  const formattedCity = city.trim().charAt(0).toUpperCase() + city.trim().slice(1);
  const offsets = [0, 18, -12, -32, 14, -24, -40];

  return {
    aqi,
    city: formattedCity,
    station: `${formattedCity} Central Monitor`,
    dominentPol: 'pm25',
    time: new Date().toISOString(),
    iaqi: {
      pm25: { v: Math.round(aqi * 0.8) },
      pm10: { v: Math.round(aqi * 1.2) },
      no2: { v: Math.round(aqi * 0.3) },
      o3: { v: 25 },
      co: { v: 8 },
      t: { v: 18 },
      h: { v: 72 },
      w: { v: 3.5 },
    },
    forecast: {
      daily: {
        pm25: offsets.map((offset, i) => {
          const avg = Math.max(20, aqi + offset);
          return {
            avg,
            day: new Date(Date.now() + i * 86400000).toISOString().split('T')[0],
            max: avg + 35,
            min: Math.max(12, avg - 40),
          };
        }),
        pm10: offsets.map((offset, i) => {
          const avg = Math.max(30, Math.round((aqi + offset) * 1.2));
          return {
            avg,
            day: new Date(Date.now() + i * 86400000).toISOString().split('T')[0],
            max: avg + 45,
            min: Math.max(18, avg - 50),
          };
        }),
      },
    },
  };
}
