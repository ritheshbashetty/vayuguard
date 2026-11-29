import { NextRequest, NextResponse } from 'next/server';
import { getGeminiResponse } from '@/lib/gemini';
import { assessFamilyRisk } from '@/lib/decision-engine';
import { clampNumber, sanitizeCity, sanitizeStringArray, sanitizeText } from '@/lib/validation';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
    }

    const aqi = clampNumber(body.aqi, 0, 500, 180);
    const city = sanitizeCity(body.city, 'Delhi');
    const familyMembers = sanitizeStringArray(body.familyMembers, 8, 60);
    const lifestyle = sanitizeText(body.lifestyle, 60) || 'urban professional';

    const risk = assessFamilyRisk(aqi, familyMembers);

    const prompt = `Based on the current conditions, generate 6 specific, actionable recommendations:

Current AQI: ${aqi} (Effective family risk AQI: ${risk.effectiveAQI}, level: ${risk.riskLabel})
City: ${city}
Family: ${JSON.stringify(familyMembers.length ? familyMembers : ['1 adult'])}
Lifestyle: ${lifestyle}

Return a JSON array with exactly 6 objects, each having:
- "title": short action title
- "description": 2-3 sentence explanation
- "category": one of "routine", "indoor", "transport", "energy", "food", "community"
- "pm25Reduction": number (µg/m³ reduction)
- "co2Reduction": number (kg/month)
- "healthBenefit": string description
- "costSaving": number (monthly in INR)
- "difficulty": "easy", "medium", or "hard"
- "timeToImplement": string
- "impactExplanation": detailed explanation of WHY this helps and HOW MUCH

Return ONLY the JSON array, no other text.`;

    const res = await getGeminiResponse(prompt, { aqi, city });

    let recommendations;
    if (res.source === 'gemini') {
      try {
        const jsonMatch = res.text.match(/\[\s*\{[\s\S]*\}\s*\]/);
        recommendations = jsonMatch ? JSON.parse(jsonMatch[0]) : JSON.parse(res.text);
      } catch {
        recommendations = getContextAwareRecommendations(aqi, risk.effectiveAQI, lifestyle);
      }
    } else {
      recommendations = getContextAwareRecommendations(aqi, risk.effectiveAQI, lifestyle);
    }

    return NextResponse.json({
      recommendations,
      riskAssessment: risk,
      source: res.source,
    });
  } catch (error) {
    console.error('Recommendations error:', error);
    return NextResponse.json({
      recommendations: getContextAwareRecommendations(180, 180, 'urban professional'),
      source: 'decision-engine',
    });
  }
}

function getContextAwareRecommendations(aqi: number, effectiveAQI: number, lifestyle: string) {
  const isSevere = effectiveAQI > 200;
  return [
    {
      title: isSevere ? 'Move All Exercise Strictly Indoors' : 'Switch Peak-Hour Cardio Indoors',
      description:
        'Replace outdoor jogging with indoor HIIT, yoga, or mobility work. This eliminates deep PM2.5 inhalation when breathing rate increases 10–20×.',
      category: 'routine',
      pm25Reduction: Math.round(aqi * 0.35),
      co2Reduction: 0,
      healthBenefit: 'Reduces acute respiratory strain by ~60%',
      costSaving: 0,
      difficulty: 'easy',
      timeToImplement: 'Immediate',
      impactExplanation: `During exercise you inhale 10–20× more air. At AQI ${aqi}, an hour outdoors exposes lungs to ~${(aqi * 0.8 * 15).toFixed(0)} µg of PM2.5. Shifting indoors eliminates this spike.`,
    },
    {
      title: 'Pre-Run Kitchen Exhaust + Cover Pots',
      description:
        'Start your kitchen exhaust 5 minutes before cooking and keep lids on pots to create negative pressure and trap aerosols.',
      category: 'indoor',
      pm25Reduction: 45,
      co2Reduction: 0.5,
      healthBenefit: 'Cuts kitchen PM2.5 spikes by up to 70%',
      costSaving: 50,
      difficulty: 'easy',
      timeToImplement: 'Immediate',
      impactExplanation:
        'Cooking on gas generates PM2.5 levels of 200–400 µg/m³—up to 10× WHO guidelines. Pre-running exhaust captures particles before they disperse into living areas.',
    },
    {
      title: lifestyle === 'work from home' ? 'Seal Mid-Morning & Evening Drafts' : 'Metro / Carpool Commute Swap',
      description:
        lifestyle === 'work from home'
          ? 'Keep window cracks sealed during 7–10 AM and 6–9 PM traffic inversions, using damp towels on gaps if AQI > 200.'
          : 'Switch solo car or open two-wheeler trips to closed metro or 3-person carpool with AC on recirculation mode.',
      category: 'transport',
      pm25Reduction: lifestyle === 'work from home' ? 28 : 22,
      co2Reduction: lifestyle === 'work from home' ? 1.8 : 48,
      healthBenefit: 'Reduces corridor & indoor peak exposure by 65%',
      costSaving: 3000,
      difficulty: 'medium',
      timeToImplement: 'Today',
      impactExplanation:
        'A solo car emits ~4.6 tons of CO₂/year and increases local NO₂. Carpooling with 2 others cuts per-capita emissions by 67% while AC recirculation drops cabin PM2.5.',
    },
    {
      title: 'Deploy Bedroom Snake Plants & Peace Lilies',
      description:
        'Place 1 NASA-studied plant per 100 sq ft; Snake Plants release oxygen at night while Peace Lilies help absorb indoor VOCs.',
      category: 'indoor',
      pm25Reduction: 25,
      co2Reduction: 0.2,
      healthBenefit: 'Passive VOC absorption + overnight O₂ support',
      costSaving: 200,
      difficulty: 'easy',
      timeToImplement: '1 day',
      impactExplanation:
        'NASA Clean Air research shows select indoor plants absorb formaldehyde and benzene through stomata while leaf surfaces capture settling dust.',
    },
    {
      title: 'Wet Mop Floors Instead of Sweeping',
      description:
        'Dry sweeping kicks up 90% of settled PM2.5 back into the breathing zone. Wet mopping with microfiber captures particles permanently.',
      category: 'routine',
      pm25Reduction: 35,
      co2Reduction: 0,
      healthBenefit: 'Cuts indoor PM2.5 resuspension by 90%',
      costSaving: 0,
      difficulty: 'easy',
      timeToImplement: 'Immediate',
      impactExplanation:
        'Settled fine dust quickly becomes airborne again under foot traffic or brooms. Wet mopping uses surface tension to remove particles permanently.',
    },
    {
      title: 'Time Errands to Mid-Day Mixing Window',
      description:
        'Winter thermal inversion traps smog near ground level at dawn and dusk. Schedule outdoor errands between 1:00 PM and 3:30 PM.',
      category: 'routine',
      pm25Reduction: Math.round(aqi * 0.3),
      co2Reduction: 0,
      healthBenefit: 'Lowers daily outdoor PM2.5 intake by ~35–40%',
      costSaving: 0,
      difficulty: 'medium',
      timeToImplement: 'Immediate',
      impactExplanation: `At AQI ${aqi}, morning/evening ground concentrations are often 30–50% higher than mid-afternoon thermal mixing windows.`,
    },
  ];
}
