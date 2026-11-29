import { GoogleGenerativeAI } from '@google/generative-ai';
import {
  buildContextualAlternatives,
  buildContextualChatResponse,
  buildContextualIndoorAdvice,
  buildContextualRoutine,
} from '@/lib/decision-engine';

export interface GeminiResult {
  text: string;
  source: 'gemini' | 'decision-engine';
}

export interface GeminiQueryContext {
  aqi?: number;
  city?: string;
  familySize?: number;
  timeOfDay?: string;
}

const SYSTEM_INSTRUCTION = `You are VāyuGuard AI, an expert environmental health assistant specializing in air quality, winter smog defense, and sustainable living for families and communities.

Your core capabilities:
1. PERSONALIZED ROUTINES: Suggest low-emission daily routines tailored to the user's location, family composition, and lifestyle
2. INDOOR AIR QUALITY: Provide science-backed indoor air purification hacks with effectiveness ratings
3. SUSTAINABLE ALTERNATIVES: Recommend practical replacements for high-emission activities
4. IMPACT QUANTIFICATION: Always explain the direct, measurable impact of each suggestion (PM2.5 reduction in µg/m³, CO₂ saved in kg, health benefits)
5. HEALTH GUIDANCE: Provide age-appropriate and condition-specific advice for family members

Rules:
- Always quantify impact with specific numbers (e.g., "This reduces your PM2.5 exposure by ~35µg/m³")
- Tailor advice to the current AQI level and time of day
- Consider vulnerable family members (children under 12, elderly above 60, pregnant women, those with asthma/COPD)
- Suggest FREE or low-cost solutions first, then premium options
- Explain the science briefly but clearly
- Be encouraging and positive — frame actions as empowering, not fearful
- Format responses with clear headings and bullet points
- Include a "Quick Win" section with the single easiest action to take right now`;

function getClient(): GoogleGenerativeAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    return null;
  }
  return new GoogleGenerativeAI(apiKey);
}

async function runWithFallback(
  prompt: string,
  context: GeminiQueryContext,
  fallbackBuilder: () => string
): Promise<GeminiResult> {
  const client = getClient();
  if (!client) {
    return { text: fallbackBuilder(), source: 'decision-engine' };
  }

  try {
    const model = client.getGenerativeModel({
      model: 'gemini-2.0-flash',
      systemInstruction: SYSTEM_INSTRUCTION,
    });
    const aqi = context.aqi ?? 180;
    const city = context.city ?? 'Delhi';
    const enrichedPrompt = `Context: AQI=${aqi}, City=${city}, Family Size=${context.familySize || 'unspecified'}, Time=${context.timeOfDay || 'daytime'}\n\nUser Query: ${prompt}`;
    const result = await model.generateContent(enrichedPrompt);
    return { text: result.response.text(), source: 'gemini' };
  } catch (error) {
    console.error('Gemini API fallback triggered:', error);
    return { text: fallbackBuilder(), source: 'decision-engine' };
  }
}

/** Sends a general air-quality question to Gemini 2.0 Flash with deterministic fallback. */
export async function getGeminiResponse(prompt: string, context: GeminiQueryContext = {}): Promise<GeminiResult> {
  const aqi = context.aqi ?? 180;
  const city = context.city ?? 'Delhi';
  return runWithFallback(prompt, context, () =>
    buildContextualChatResponse(prompt, { aqi, city, timeOfDay: context.timeOfDay })
  );
}

/** Generates a personalized hour-by-hour low-emission routine tailored to family & lifestyle. */
export async function getPersonalizedRoutine(
  currentAQI: number,
  city: string,
  lifestyle: string,
  familyMembers: string[]
): Promise<GeminiResult> {
  const prompt = `Generate a personalized daily routine for a family in ${city} where the current AQI is ${currentAQI}.

Family members: ${familyMembers.join(', ')}
Lifestyle: ${lifestyle}

Create a detailed hour-by-hour routine from 6 AM to 10 PM that minimizes outdoor exposure during peak pollution, suggests optimal outdoor windows, indoor exercises, anti-inflammatory meals, and emission reductions. For each activity state estimated PM2.5 exposure (µg/m³), an alternative if AQI worsens, and health benefit. End with Today's Impact Summary.`;

  return runWithFallback(prompt, { aqi: currentAQI, city }, () =>
    buildContextualRoutine({ aqi: currentAQI, city, lifestyle, familyMembers })
  );
}

/** Generates budget-tiered indoor air purification guidance for a specific room. */
export async function getIndoorHackAdvice(
  roomType: string,
  currentAQI: number,
  budget: string,
  existingSetup: string
): Promise<GeminiResult> {
  const prompt = `Provide tailored indoor air quality improvement advice for a ${roomType} when outdoor AQI is ${currentAQI}. Budget: ${budget}. Current setup: ${existingSetup}. Include immediate free actions, short-term improvements, long-term investments, effectiveness (% PM2.5 reduction), science, and quantified PM2.5 reduction.`;

  return runWithFallback(prompt, { aqi: currentAQI }, () =>
    buildContextualIndoorAdvice({ aqi: currentAQI, city: 'home', roomType, budget })
  );
}

/** Suggests lower-emission alternatives with quantified PM2.5, CO2, and cost savings. */
export async function getSustainableAlternatives(
  activity: string,
  city: string,
  currentAQI: number
): Promise<GeminiResult> {
  const prompt = `Suggest sustainable, low-emission alternatives for "${activity}" in ${city} (current AQI: ${currentAQI}). Rank 3-5 options with PM2.5 reduction, CO₂ reduction, cost savings, difficulty, and city-wide impact.`;

  return runWithFallback(prompt, { aqi: currentAQI, city }, () =>
    buildContextualAlternatives(activity, { aqi: currentAQI, city })
  );
}
