import { GoogleGenerativeAI } from '@google/generative-ai';
import {
  buildContextualAlternatives,
  buildContextualChatResponse,
  buildContextualIndoorAdvice,
  buildContextualRoutine,
} from '@/lib/decision-engine';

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

export async function getGeminiResponse(
  prompt: string,
  context?: { aqi?: number; city?: string; familySize?: number; timeOfDay?: string }
): Promise<{ text: string; source: 'gemini' | 'decision-engine' }> {
  const client = getClient();
  const aqi = context?.aqi ?? 180;
  const city = context?.city ?? 'Delhi';

  if (!client) {
    return {
      text: buildContextualChatResponse(prompt, { aqi, city, timeOfDay: context?.timeOfDay }),
      source: 'decision-engine',
    };
  }

  try {
    const model = client.getGenerativeModel({
      model: 'gemini-2.0-flash',
      systemInstruction: SYSTEM_INSTRUCTION,
    });

    const enrichedPrompt = context
      ? `Context: AQI=${aqi}, City=${city}, Family Size=${context.familySize || 'unspecified'}, Time=${context.timeOfDay || 'daytime'}\n\nUser Query: ${prompt}`
      : prompt;

    const result = await model.generateContent(enrichedPrompt);
    return { text: result.response.text(), source: 'gemini' };
  } catch (error) {
    console.error('Gemini API fallback triggered:', error);
    return {
      text: buildContextualChatResponse(prompt, { aqi, city, timeOfDay: context?.timeOfDay }),
      source: 'decision-engine',
    };
  }
}

export async function getPersonalizedRoutine(
  currentAQI: number,
  city: string,
  lifestyle: string,
  familyMembers: string[]
): Promise<{ text: string; source: 'gemini' | 'decision-engine' }> {
  const client = getClient();
  if (!client) {
    return {
      text: buildContextualRoutine({ aqi: currentAQI, city, lifestyle, familyMembers }),
      source: 'decision-engine',
    };
  }

  const prompt = `Generate a personalized daily routine for a family in ${city} where the current AQI is ${currentAQI}.

Family members: ${familyMembers.join(', ')}
Lifestyle: ${lifestyle}

Create a detailed hour-by-hour routine from 6 AM to 10 PM that:
1. Minimizes outdoor exposure during peak pollution (usually 7-10 AM and 5-8 PM)
2. Suggests the best windows for outdoor activities
3. Recommends indoor exercises and activities
4. Includes meal suggestions that boost respiratory health (anti-inflammatory foods)
5. Provides specific actions to reduce the family's own emission footprint

For EACH activity, state:
- Estimated PM2.5 exposure (µg/m³)
- Alternative if AQI worsens
- Health benefit or risk avoided

End with a "Today's Impact Summary" showing total PM2.5 exposure avoided vs. a typical unplanned day.`;

  const res = await getGeminiResponse(prompt, { aqi: currentAQI, city });
  if (res.source === 'decision-engine') {
    return {
      text: buildContextualRoutine({ aqi: currentAQI, city, lifestyle, familyMembers }),
      source: 'decision-engine',
    };
  }
  return res;
}

export async function getIndoorHackAdvice(
  roomType: string,
  currentAQI: number,
  budget: string,
  existingSetup: string
): Promise<{ text: string; source: 'gemini' | 'decision-engine' }> {
  const client = getClient();
  if (!client) {
    return {
      text: buildContextualIndoorAdvice({ aqi: currentAQI, city: 'home', roomType, budget }),
      source: 'decision-engine',
    };
  }

  const prompt = `Provide tailored indoor air quality improvement advice for a ${roomType} when outdoor AQI is ${currentAQI}.

Budget: ${budget}
Current setup: ${existingSetup}

Include:
1. Immediate actions (free, do right now)
2. Short-term improvements (this week)
3. Long-term investments (this season)

For each suggestion, provide:
- Effectiveness rating (% PM2.5 reduction)
- Cost estimate
- Time to implement
- Scientific basis (1-2 sentences)
- Impact statement: "This will reduce your room's PM2.5 from approximately X to Y µg/m³"`;

  const res = await getGeminiResponse(prompt, { aqi: currentAQI });
  if (res.source === 'decision-engine') {
    return {
      text: buildContextualIndoorAdvice({ aqi: currentAQI, city: 'home', roomType, budget }),
      source: 'decision-engine',
    };
  }
  return res;
}

export async function getSustainableAlternatives(
  activity: string,
  city: string,
  currentAQI: number
): Promise<{ text: string; source: 'gemini' | 'decision-engine' }> {
  const client = getClient();
  if (!client) {
    return {
      text: buildContextualAlternatives(activity, { aqi: currentAQI, city }),
      source: 'decision-engine',
    };
  }

  const prompt = `Suggest sustainable, low-emission alternatives for "${activity}" in ${city} (current AQI: ${currentAQI}).

Provide 3-5 alternatives ranked by:
1. Emission reduction (highest first)
2. Practicality
3. Cost-effectiveness

For each alternative:
- PM2.5 reduction: X µg/m³ per day
- CO₂ reduction: X kg per month
- Annual cost saving: ₹X / $X
- Difficulty: Easy/Medium/Hard
- "If everyone in ${city} did this": [city-wide impact statement]`;

  const res = await getGeminiResponse(prompt, { aqi: currentAQI, city });
  if (res.source === 'decision-engine') {
    return {
      text: buildContextualAlternatives(activity, { aqi: currentAQI, city }),
      source: 'decision-engine',
    };
  }
  return res;
}
