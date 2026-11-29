import { NextRequest, NextResponse } from 'next/server';
import { getAQIByCity, getAQIByCoords, searchStations, getDemoAQIData } from '@/lib/aqi-service';
import { sanitizeCity, sanitizeText, validateCoordinates } from '@/lib/validation';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const rawCity = searchParams.get('city');
  const latRaw = searchParams.get('lat');
  const lngRaw = searchParams.get('lng');
  const rawSearch = searchParams.get('search');
  const demo = searchParams.get('demo') === 'true';

  const city = sanitizeCity(rawCity, 'delhi');

  try {
    if (rawSearch) {
      const keyword = sanitizeText(rawSearch, 64);
      if (!keyword) {
        return NextResponse.json({ error: 'Invalid search keyword' }, { status: 400 });
      }
      const stations = await searchStations(keyword);
      return NextResponse.json({ stations });
    }

    if (demo) {
      const demoData = getDemoAQIData(city);
      return NextResponse.json({ data: demoData, demo: true });
    }

    const coords = validateCoordinates(latRaw, lngRaw);
    const aqiData = coords ? await getAQIByCoords(coords.lat, coords.lng) : await getAQIByCity(city);

    if (!aqiData) {
      const fallback = getDemoAQIData(city);
      return NextResponse.json({ data: fallback, demo: true });
    }

    return NextResponse.json({ data: aqiData, demo: false });
  } catch (error) {
    console.error('AQI API error:', error);
    const fallback = getDemoAQIData(city);
    return NextResponse.json({ data: fallback, demo: true });
  }
}
