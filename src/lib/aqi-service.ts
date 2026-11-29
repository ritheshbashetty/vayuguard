import type { AQIData } from '@/types';
import { DEMO_CITIES } from '@/lib/constants';

const WAQI_BASE_URL = 'https://api.waqi.info';
const OPEN_METEO_GEO_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const OPEN_METEO_AQ_URL = 'https://air-quality-api.open-meteo.com/v1/air-quality';
const OPEN_METEO_WEATHER_URL = 'https://api.open-meteo.com/v1/forecast';

interface WaqiFeedResponse {
  status?: string;
  data?: {
    aqi?: number;
    city?: { name?: string };
    dominentpol?: string;
    time?: { s?: string };
    iaqi?: AQIData['iaqi'];
    forecast?: AQIData['forecast'];
  };
}

interface WaqiSearchStation {
  station?: { name?: string };
  aqi?: string;
  uid: number;
}

function hasValidWaqiToken(): boolean {
  const token = process.env.WAQI_API_TOKEN?.trim();
  return Boolean(token && token !== 'demo' && token !== 'your_waqi_token_here');
}

function resolveKnownCoords(city: string): { name: string; lat: number; lng: number } | null {
  const normalized = city.trim().toLowerCase();
  const match = DEMO_CITIES.find((c) => c.name.toLowerCase() === normalized);
  return match ? { name: match.name, lat: match.lat, lng: match.lng } : null;
}

async function fetchWaqiFeed(feedPath: string, fallbackName: string): Promise<AQIData | null> {
  if (!hasValidWaqiToken()) return null;
  try {
    const token = process.env.WAQI_API_TOKEN!;
    const response = await fetch(
      `${WAQI_BASE_URL}/feed/${feedPath}/?token=${encodeURIComponent(token)}`,
      { next: { revalidate: 300 } }
    );
    const data: WaqiFeedResponse = await response.json();
    if (data.status === 'ok' && typeof data.data?.aqi === 'number') {
      const stationName = data.data.city?.name || fallbackName;
      return {
        aqi: data.data.aqi,
        city: stationName,
        station: stationName,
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

async function geocodeCity(city: string): Promise<{ name: string; lat: number; lng: number } | null> {
  const known = resolveKnownCoords(city);
  if (known) return known;

  try {
    const res = await fetch(`${OPEN_METEO_GEO_URL}?name=${encodeURIComponent(city)}&count=1&language=en`, {
      next: { revalidate: 3600 },
    });
    const json = await res.json();
    const first = json?.results?.[0];
    if (first && typeof first.latitude === 'number' && typeof first.longitude === 'number') {
      const label = first.country ? `${first.name}, ${first.country}` : first.name;
      return { name: label, lat: first.latitude, lng: first.longitude };
    }
    return null;
  } catch {
    return null;
  }
}

/** Aggregates hourly Open-Meteo pollutant/AQI series into up to 7 daily summaries. */
export function aggregateDailyForecast(
  times: string[] = [],
  values: number[] = []
): Array<{ avg: number; day: string; max: number; min: number }> {
  const buckets = new Map<string, number[]>();
  const len = Math.min(times.length, values.length);
  for (let i = 0; i < len; i++) {
    const day = times[i]?.split('T')[0];
    const val = values[i];
    if (!day || typeof val !== 'number' || !Number.isFinite(val)) continue;
    const list = buckets.get(day) || [];
    list.push(val);
    buckets.set(day, list);
  }

  return Array.from(buckets.entries())
    .slice(0, 7)
    .map(([day, arr]) => {
      const sum = arr.reduce((a, b) => a + b, 0);
      return {
        day,
        avg: Math.round(sum / arr.length),
        max: Math.round(Math.max(...arr)),
        min: Math.round(Math.min(...arr)),
      };
    });
}

async function getOpenMeteoAQIByCoords(
  lat: number,
  lng: number,
  cityLabel: string
): Promise<AQIData | null> {
  try {
    const aqUrl = `${OPEN_METEO_AQ_URL}?latitude=${lat}&longitude=${lng}&current=us_aqi,pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,ozone,sulphur_dioxide&hourly=pm2_5,pm10,us_aqi&forecast_days=7`;
    const wxUrl = `${OPEN_METEO_WEATHER_URL}?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m,wind_speed_10m`;

    const [aqRes, wxRes] = await Promise.all([
      fetch(aqUrl, { next: { revalidate: 300 } }),
      fetch(wxUrl, { next: { revalidate: 300 } }).catch(() => null),
    ]);

    if (!aqRes.ok) return null;
    const aqJson = await aqRes.json();
    const wxJson = wxRes && wxRes.ok ? await wxRes.json().catch(() => null) : null;
    const current = aqJson?.current;
    if (!current || typeof current.us_aqi !== 'number') return null;

    return {
      aqi: Math.round(current.us_aqi),
      city: cityLabel,
      station: `${cityLabel} (Open-Meteo Live)`,
      dominentPol: 'pm25',
      time: current.time ? `${current.time}:00Z` : new Date().toISOString(),
      iaqi: {
        pm25: typeof current.pm2_5 === 'number' ? { v: Number(current.pm2_5.toFixed(1)) } : undefined,
        pm10: typeof current.pm10 === 'number' ? { v: Number(current.pm10.toFixed(1)) } : undefined,
        no2:
          typeof current.nitrogen_dioxide === 'number'
            ? { v: Number((current.nitrogen_dioxide / 1.88).toFixed(1)) }
            : undefined,
        o3: typeof current.ozone === 'number' ? { v: Number((current.ozone / 2.0).toFixed(1)) } : undefined,
        so2:
          typeof current.sulphur_dioxide === 'number'
            ? { v: Number((current.sulphur_dioxide / 2.62).toFixed(1)) }
            : undefined,
        co:
          typeof current.carbon_monoxide === 'number'
            ? { v: Number((current.carbon_monoxide / 1145).toFixed(2)) }
            : undefined,
        t:
          typeof wxJson?.current?.temperature_2m === 'number'
            ? { v: Math.round(wxJson.current.temperature_2m) }
            : undefined,
        h:
          typeof wxJson?.current?.relative_humidity_2m === 'number'
            ? { v: Math.round(wxJson.current.relative_humidity_2m) }
            : undefined,
        w:
          typeof wxJson?.current?.wind_speed_10m === 'number'
            ? { v: Number((wxJson.current.wind_speed_10m / 3.6).toFixed(1)) }
            : undefined,
      },
      forecast: {
        daily: {
          pm25: aggregateDailyForecast(aqJson?.hourly?.time, aqJson?.hourly?.us_aqi),
          pm10: aggregateDailyForecast(aqJson?.hourly?.time, aqJson?.hourly?.pm10),
        },
      },
    };
  } catch (error) {
    console.error('Open-Meteo AQI error:', error);
    return null;
  }
}

/** Fetches live AQI by city name, preferring WAQI when tokenized and Open-Meteo otherwise. */
export async function getAQIByCity(city: string): Promise<AQIData | null> {
  const waqi = await fetchWaqiFeed(encodeURIComponent(city), city);
  if (waqi) return waqi;

  const coords = await geocodeCity(city);
  return coords ? getOpenMeteoAQIByCoords(coords.lat, coords.lng, coords.name) : null;
}

/** Fetches live AQI by latitude/longitude coordinates. */
export async function getAQIByCoords(lat: number, lng: number): Promise<AQIData | null> {
  const label = `Location (${lat.toFixed(2)}, ${lng.toFixed(2)})`;
  const waqi = await fetchWaqiFeed(`geo:${lat};${lng}`, label);
  if (waqi) return waqi;

  return getOpenMeteoAQIByCoords(lat, lng, label);
}

/** Searches WAQI monitoring stations when a valid WAQI token is configured. */
export async function searchStations(keyword: string): Promise<Array<{ name: string; aqi: number; uid: number }>> {
  if (!hasValidWaqiToken()) return [];
  try {
    const token = process.env.WAQI_API_TOKEN!;
    const response = await fetch(
      `${WAQI_BASE_URL}/search/?keyword=${encodeURIComponent(keyword)}&token=${encodeURIComponent(token)}`
    );
    const data: { status?: string; data?: WaqiSearchStation[] } = await response.json();

    if (data.status === 'ok' && Array.isArray(data.data)) {
      return data.data.slice(0, 15).map((station) => ({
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

/** Deterministic fallback AQI & 7-day winter smog forecast data for offline resilience. */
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
