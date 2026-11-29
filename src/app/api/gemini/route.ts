import { NextRequest, NextResponse } from 'next/server';
import {
  getGeminiResponse,
  getPersonalizedRoutine,
  getIndoorHackAdvice,
  getSustainableAlternatives,
  type GeminiResult,
} from '@/lib/gemini';
import {
  clampNumber,
  isValidGeminiType,
  safeParseJsonObject,
  sanitizeCity,
  sanitizeStringArray,
  sanitizeText,
} from '@/lib/validation';

export async function POST(request: NextRequest) {
  try {
    const body = await safeParseJsonObject(request);
    if (!body) {
      return NextResponse.json({ error: 'Invalid JSON request body' }, { status: 400 });
    }

    const type = isValidGeminiType(body.type) ? body.type : 'chat';
    const prompt = sanitizeText(body.prompt, 1000);
    const rawContext =
      body.context && typeof body.context === 'object' && !Array.isArray(body.context)
        ? (body.context as Record<string, unknown>)
        : {};

    const aqi = clampNumber(rawContext.aqi, 0, 500, 180);
    const city = sanitizeCity(rawContext.city, 'Delhi');
    const lifestyle = sanitizeText(rawContext.lifestyle, 60) || 'working professional';
    const familyMembers = sanitizeStringArray(rawContext.familyMembers, 8, 60);
    const roomType = sanitizeText(rawContext.roomType, 40) || 'living room';
    const budget = sanitizeText(rawContext.budget, 20) || 'low';
    const existingSetup = sanitizeText(rawContext.existingSetup, 120) || 'basic ventilation';
    const timeOfDay = sanitizeText(rawContext.timeOfDay, 20) || 'daytime';

    if (type === 'chat' && !prompt) {
      return NextResponse.json({ error: 'Prompt is required for chat queries' }, { status: 400 });
    }

    let result: GeminiResult;
    switch (type) {
      case 'routine':
        result = await getPersonalizedRoutine(
          aqi,
          city,
          lifestyle,
          familyMembers.length ? familyMembers : ['2 adults']
        );
        break;
      case 'indoor':
        result = await getIndoorHackAdvice(roomType, aqi, budget, existingSetup);
        break;
      case 'alternatives':
        result = await getSustainableAlternatives(prompt || 'Daily car commute', city, aqi);
        break;
      case 'chat':
      default:
        result = await getGeminiResponse(prompt, { aqi, city, timeOfDay });
        break;
    }

    return NextResponse.json({ response: result.text, source: result.source });
  } catch (error) {
    console.error('Gemini route error:', error);
    return NextResponse.json({ error: 'Unable to process request right now' }, { status: 500 });
  }
}
