import { NextRequest, NextResponse } from 'next/server';
import { getGeminiResponse } from '@/lib/gemini';
import { assessFamilyRisk, buildContextAwareRecommendations } from '@/lib/decision-engine';
import {
  clampNumber,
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

    const aqi = clampNumber(body.aqi, 0, 500, 180);
    const city = sanitizeCity(body.city, 'Delhi');
    const familyMembers = sanitizeStringArray(body.familyMembers, 8, 60);
    const lifestyle = sanitizeText(body.lifestyle, 60) || 'urban professional';
    const risk = assessFamilyRisk(aqi, familyMembers);

    const prompt = `Generate 6 specific, actionable JSON recommendation objects for AQI=${aqi} (effective risk AQI=${risk.effectiveAQI}, ${risk.riskLabel}) in ${city}, family=${JSON.stringify(familyMembers.length ? familyMembers : ['1 adult'])}, lifestyle=${lifestyle}. Each object requires: title, description, category ("routine"|"indoor"|"transport"|"energy"|"food"|"community"), pm25Reduction (number), co2Reduction (number), healthBenefit, costSaving (number), difficulty ("easy"|"medium"|"hard"), timeToImplement, impactExplanation. Return ONLY the JSON array.`;

    const res = await getGeminiResponse(prompt, { aqi, city });
    let recommendations = buildContextAwareRecommendations(aqi, risk.effectiveAQI, lifestyle);

    if (res.source === 'gemini') {
      try {
        const jsonMatch = res.text.match(/\[\s*\{[\s\S]*\}\s*\]/);
        const parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : JSON.parse(res.text);
        if (Array.isArray(parsed) && parsed.length > 0) {
          recommendations = parsed;
        }
      } catch {
        // Keep deterministic context-aware recommendations on malformed LLM JSON
      }
    }

    return NextResponse.json({
      recommendations,
      riskAssessment: risk,
      source: res.source,
    });
  } catch (error) {
    console.error('Recommendations error:', error);
    return NextResponse.json({
      recommendations: buildContextAwareRecommendations(180, 180, 'urban professional'),
      source: 'decision-engine',
    });
  }
}
