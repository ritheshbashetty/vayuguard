import test from 'node:test';
import assert from 'node:assert/strict';

import { getAQIByCity, getAQIByCoords, searchStations } from '@/lib/aqi-service';

test('getAQIByCity uses Open-Meteo live & weather endpoints when WAQI token is unset', async () => {
  const originalFetch = globalThis.fetch;
  const prevToken = process.env.WAQI_API_TOKEN;
  delete process.env.WAQI_API_TOKEN;

  globalThis.fetch = (async (input: string | URL | Request) => {
    const url = String(input);
    if (url.includes('air-quality-api.open-meteo.com')) {
      return new Response(
        JSON.stringify({
          current: {
            time: '2026-11-29T13:00',
            us_aqi: 215,
            pm2_5: 145.2,
            pm10: 170.4,
            carbon_monoxide: 1145,
            nitrogen_dioxide: 37.6,
            ozone: 60,
            sulphur_dioxide: 26.2,
          },
          hourly: {
            time: ['2026-11-29T08:00', '2026-11-29T14:00'],
            us_aqi: [240, 190],
            pm10: [180, 150],
          },
        }),
        { status: 200 }
      );
    }
    if (url.startsWith('https://api.open-meteo.com')) {
      return new Response(
        JSON.stringify({ current: { temperature_2m: 19, relative_humidity_2m: 68, wind_speed_10m: 7.2 } }),
        { status: 200 }
      );
    }
    return new Response(JSON.stringify({ results: [{ name: 'Pune', country: 'India', latitude: 18.52, longitude: 73.85 }] }), { status: 200 });
  }) as typeof fetch;

  try {
    const data = await getAQIByCity('Pune');
    assert.ok(data);
    assert.equal(data.aqi, 215);
    assert.equal(data.city, 'Pune, India');
    assert.equal(data.iaqi.pm25?.v, 145.2);
    assert.equal(data.iaqi.co?.v, 1);
    assert.equal(data.iaqi.t?.v, 19);
    assert.equal(data.iaqi.h?.v, 68);
    assert.equal(data.iaqi.w?.v, 2);
    assert.equal(data.forecast?.daily.pm25?.[0]?.avg, 215);

    const byCoords = await getAQIByCoords(28.6, 77.2);
    assert.ok(byCoords);
    assert.ok(byCoords.city.includes('28.60'));

    const stations = await searchStations('delhi');
    assert.deepEqual(stations, []);
  } finally {
    globalThis.fetch = originalFetch;
    if (prevToken !== undefined) process.env.WAQI_API_TOKEN = prevToken;
  }
});

test('getAQIByCity returns null cleanly when geocoding fails', async () => {
  const originalFetch = globalThis.fetch;
  const prevToken = process.env.WAQI_API_TOKEN;
  delete process.env.WAQI_API_TOKEN;

  globalThis.fetch = (async () => new Response(JSON.stringify({ results: [] }), { status: 200 })) as typeof fetch;
  try {
    const result = await getAQIByCity('NonExistentCityXYZ123');
    assert.equal(result, null);
  } finally {
    globalThis.fetch = originalFetch;
    if (prevToken !== undefined) process.env.WAQI_API_TOKEN = prevToken;
  }
});
