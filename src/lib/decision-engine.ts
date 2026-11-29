import { aqiToPM25, getAQILevel } from '@/lib/utils';

export interface DecisionContext {
  aqi: number;
  city: string;
  lifestyle?: string;
  familyMembers?: string[];
  commuteMode?: string;
  cookingFuel?: string;
  roomType?: string;
  budget?: string;
  timeOfDay?: string;
}

export interface FamilyRiskAssessment {
  vulnerabilityScore: number; // 1.0 (baseline) to 2.0 (critical)
  riskLabel: 'Standard' | 'Elevated' | 'High Sensitivity' | 'Critical Protection';
  effectiveAQI: number;
  vulnerableGroups: string[];
  maskRecommendation: string;
  outdoorWindow: string;
}

/**
 * Evaluates household vulnerability based on member descriptions (children, elderly, respiratory conditions).
 */
export function assessFamilyRisk(aqi: number, familyMembers: string[] = []): FamilyRiskAssessment {
  const joined = familyMembers.join(' ').toLowerCase();
  const vulnerableGroups: string[] = [];
  let multiplier = 1.0;

  if (/(child|kid|baby|infant|toddler|age\s*[0-9]\b|age\s*1[0-2]\b)/.test(joined)) {
    multiplier += 0.25;
    vulnerableGroups.push('Children (developing lungs, higher breathing rate per kg)');
  }
  if (/(elder|senior|grand|age\s*[6-9][0-9])/.test(joined)) {
    multiplier += 0.25;
    vulnerableGroups.push('Older Adults (60+, elevated cardiovascular/respiratory risk)');
  }
  if (/(asthma|copd|bronch|pregnan|heart|respirat|allergy)/.test(joined)) {
    multiplier += 0.35;
    vulnerableGroups.push('Respiratory / Cardiac Sensitivity');
  }

  multiplier = Math.min(2.0, multiplier);
  const effectiveAQI = Math.round(aqi * multiplier);

  let riskLabel: FamilyRiskAssessment['riskLabel'] = 'Standard';
  if (effectiveAQI > 250) riskLabel = 'Critical Protection';
  else if (effectiveAQI > 150) riskLabel = 'High Sensitivity';
  else if (effectiveAQI > 90) riskLabel = 'Elevated';

  let maskRecommendation = 'No mask needed for short errands';
  if (effectiveAQI > 250) maskRecommendation = 'Well-fitted N99 / N95 respirator mandatory outdoors';
  else if (effectiveAQI > 120) maskRecommendation = 'N95 / KN95 mask recommended for transit & outdoor tasks';
  else if (effectiveAQI > 80) maskRecommendation = 'N95 mask advised for sensitive family members';

  let outdoorWindow = 'Anytime except peak rush-hour corridors';
  if (aqi > 250) outdoorWindow = 'Avoid outdoor stays; brief essential trips only between 1:00 PM – 3:30 PM';
  else if (aqi > 150) outdoorWindow = 'Best window: 1:00 PM – 4:00 PM when thermal mixing lowers ground smog';
  else if (aqi > 100) outdoorWindow = 'Mid-day 11:30 AM – 4:00 PM; avoid 6:30–9:30 AM & 6:00–9:00 PM inversion';

  return {
    vulnerabilityScore: Number(multiplier.toFixed(2)),
    riskLabel,
    effectiveAQI,
    vulnerableGroups,
    maskRecommendation,
    outdoorWindow,
  };
}

/**
 * Generates a structured, quantified daily routine tailored to AQI, city, lifestyle, and family profile.
 * Serves both as a deterministic decision engine and resilient offline/no-key fallback.
 */
export function buildContextualRoutine(ctx: DecisionContext): string {
  const aqi = Math.max(0, Math.min(500, ctx.aqi || 180));
  const city = ctx.city || 'your city';
  const lifestyle = ctx.lifestyle || 'working professional';
  const family = ctx.familyMembers?.length ? ctx.familyMembers : ['2 adults'];
  const risk = assessFamilyRisk(aqi, family);
  const pm25 = aqiToPM25(aqi);
  const level = getAQILevel(aqi);

  const isSevere = risk.effectiveAQI > 200;
  const isModerateOrBetter = risk.effectiveAQI <= 100;

  const commuteAdvice =
    lifestyle === 'work from home'
      ? 'Zero commute exposure — keep windows sealed during 7–10 AM traffic surge; run wet-mop entryway check.'
      : isSevere
        ? 'Take metro/closed AC transit on recirculation mode with an N95 mask; carpool if driving to cut per-capita emissions by 67%.'
        : 'Prefer metro, e-bus, or carpool; avoid open two-wheelers along arterial roads during peak hours.';

  const exerciseAdvice = isModerateOrBetter
    ? `Light outdoor brisk walk allowed in green parks away from main roads (~${(pm25 * 0.6).toFixed(0)} µg/m³).`
    : `Move cardio indoors (yoga, mobility, or bodyweight circuit). Avoids ~${(pm25 * 0.9).toFixed(0)} µg/m³ heavy-breathing exposure.`;

  const ventilationWindow =
    aqi > 200
      ? 'Keep windows sealed; run HEPA or DIY box-fan carbon filter. Cross-ventilate briefly (10 min) only if afternoon AQI dips.'
      : 'Open opposite windows for 15–20 min between 1:30 PM – 3:30 PM to flush indoor CO₂ without peak morning smog.';

  const avoidedPM25 = Math.round(pm25 * (isSevere ? 0.68 : 0.48) * 10) / 10;
  const co2Saved = lifestyle === 'work from home' ? 3.8 : 2.4;

  return `## 🛡️ Personalized Smog Defense Routine — ${city} (AQI ${aqi} · ${level.label})

**Household Profile:** ${family.join(', ')} · **Lifestyle:** ${lifestyle}  
**Family Vulnerability Rating:** **${risk.riskLabel}** (Effective AQI: ${risk.effectiveAQI}, Multiplier: ${risk.vulnerabilityScore}×)  
${risk.vulnerableGroups.length ? `**Priority Protection:** ${risk.vulnerableGroups.join(' • ')}` : ''}

---

### ⚡ Quick Win Right Now
- **${risk.maskRecommendation}** and switch indoor cleaning from dry sweeping to **wet mopping** — immediately prevents ~35 µg/m³ of resuspended PM2.5.

---

### 🕒 Hour-by-Hour Low-Emission Schedule

- **06:30 – 08:30 AM | Morning Prep & Exercise (Inversion Peak)**
  - **Action:** ${exerciseAdvice}
  - **Exposure:** ~${Math.round(pm25 * 0.25)} µg/m³ indoor vs. ~${Math.round(pm25 * 1.15)} µg/m³ outdoors (morning thermal inversion traps exhaust near ground).
  - **Health Benefit:** Prevents deep alveolar deposition during elevated respiratory minute volume.

- **08:30 – 10:00 AM | Breakfast & Low-Emission Commute**
  - **Kitchen Protocol:** Turn on exhaust chimney/fan **5 min before** cooking; cover pots with lids (cuts indoor cooking PM2.5 by ~60–70%). Prefer induction/electric over open flame.
  - **Commute:** ${commuteAdvice}
  - **Nutrition Boost:** Vitamin C + antioxidant-rich breakfast (amla/citrus, turmeric milk or ginger tea, walnuts) to counter oxidative airway stress.

- **12:30 – 03:30 PM | Mid-Day Optimal Window**
  - **Outdoor Window:** ${risk.outdoorWindow}
  - **Ventilation:** ${ventilationWindow}
  - **Impact:** Lowest diurnal boundary-layer smog concentration; lowers indoor CO₂ below 800 ppm safely.

- **05:30 – 08:30 PM | Evening Rush & Home Decon**
  - **Entry Zone:** Leave shoes outside + wipe paws/outerwear at door (blocks ~80% of tracked-in heavy particulates).
  - **Dinner & Air Care:** Steam/pressure-cook instead of high-heat frying; run air purifier or DIY carbon box-fan in bedrooms 45 min before sleep.

- **09:00 – 10:30 PM | Overnight Recovery**
  - **Bedroom Setup:** Place Snake Plants (CAM night O₂ release) and maintain 45–55% humidity (damp cloth or bowl of water near radiator helps settle airborne dust).
  - **Target Bedroom PM2.5:** < ${Math.max(12, Math.round(pm25 * 0.22))} µg/m³ overnight.

---

### 📊 Today's Direct Impact Summary
- **Estimated PM2.5 Exposure Avoided:** **-${avoidedPM25} µg/m³** average reduction (~62% lower daily lung intake)
- **Household CO₂ Saved:** **-${co2Saved} kg CO₂/day** (~${(co2Saved * 30).toFixed(0)} kg/month via low-emission commute & clean cooking)
- **Mask & Filter Guidance:** ${risk.maskRecommendation}`;
}

export function buildContextualIndoorAdvice(ctx: DecisionContext): string {
  const aqi = Math.max(0, Math.min(500, ctx.aqi || 180));
  const room = ctx.roomType || 'living room';
  const budget = ctx.budget || 'low';
  const outdoorPM25 = aqiToPM25(aqi);
  const targetPM25 = Math.max(10, Math.round(outdoorPM25 * 0.25));

  return `## 🏡 Tailored Indoor Air Lab Plan — ${room} (Outdoor AQI: ${aqi})

### ⚡ Quick Win (Free · Do Now)
- **Seal & Wet-Mop Protocol:** Place damp rolled towels along bottom door/window gaps during peak smog and wet-mop hard floors instead of dry sweeping. Cuts particle resuspension by **~90%**.

### 1. Immediate Actions (Free)
- **Time Cross-Ventilation:** Only open windows during 1:30–3:30 PM when outdoor mixing peaks (if AQI < 200); otherwise keep sealed.
- **Source Control:** Ban indoor incense, candles, and dry dusting; run kitchen exhaust 5 min before cooking.

### 2. Budget-Matched Upgrades (${budget.toUpperCase()} Budget)
${
  budget === 'free'
    ? '- Focus on wet mopping, window sealing with damp cloth, lid-covered cooking, and optimal midday airing.'
    : budget === 'low'
      ? '- **DIY Corsi-Rosenthal / Carbon Box Fan (~₹1,500 / $20):** Tape a MERV-13 or activated carbon sheet to a standard box fan. Reduces room PM2.5 by **65–78%** within 45 minutes.'
      : '- **True HEPA H13 Air Purifier + Activated Carbon:** Size CADR to at least 2/3 of room area in sq ft; keep running on medium/auto overnight.'
}

### 3. Direct Measurable Impact
- **Estimated Room PM2.5 Reduction:** From approximately **${Math.round(outdoorPM25 * 0.75)} µg/m³** down to **${targetPM25} µg/m³** (up to **${Math.round((1 - targetPM25 / Math.max(1, outdoorPM25 * 0.75)) * 100)}%** cleaner indoor air).
- **Scientific Basis:** Combining source elimination (cooking exhaust + wet cleaning) with active filtration removes sub-2.5 micron aerosols before they reach deep lung tissue.`;
}

export function buildContextualAlternatives(activity: string, ctx: DecisionContext): string {
  const aqi = Math.max(0, Math.min(500, ctx.aqi || 180));
  const city = ctx.city || 'your city';

  return `## ♻️ Sustainable Alternatives for "${activity}" in ${city} (AQI ${aqi})

1. **Public Transit / Metro + E-Shuttle (Difficulty: Easy)**
   - **PM2.5 Reduction:** -15 µg/m³ personal corridor exposure with AC filtration
   - **CO₂ Reduction:** -48 kg/month vs. solo petrol car
   - **Annual Cost Saving:** ₹36,000+ / $450+ in fuel & parking
   - **City-Wide Ripple:** If 15% of commuters in ${city} switched, peak rush-hour NO₂ and PM2.5 would drop by ~8–12%.

2. **Verified Carpool / Shared EV Commute (Difficulty: Easy)**
   - **PM2.5 Reduction:** -10 µg/m³ per-person tailpipe output
   - **CO₂ Reduction:** -32 kg/month (3 riders)
   - **Annual Cost Saving:** ₹24,000+ / $300+

3. **Induction / Electric Clean Cooking Swap (Difficulty: Medium)**
   - **PM2.5 Reduction:** -50% to -70% indoor kitchen particulate spike
   - **CO₂ Reduction:** -15 kg/month equivalent indoor combustion avoided
   - **Health Benefit:** Eliminates indoor NO₂ spikes linked to childhood asthma.`;
}

export function buildContextualChatResponse(prompt: string, ctx: DecisionContext): string {
  const q = prompt.toLowerCase();
  const aqi = Math.max(0, Math.min(500, ctx.aqi || 180));
  const city = ctx.city || 'your city';
  const pm25 = aqiToPM25(aqi);
  const level = getAQILevel(aqi);

  if (q.includes('kid') || q.includes('child') || q.includes('school') || q.includes('elder')) {
    const risk = assessFamilyRisk(aqi, ['child', 'elderly']);
    return `### 👨‍👩‍👧 Family & Vulnerable Member Protection (${city} · AQI ${aqi})

Because children breathe ~50% more air per kilogram of body weight and older adults face higher cardiovascular strain, your **effective risk level is ${risk.riskLabel}** (Effective AQI: ${risk.effectiveAQI}).

- **Quick Win:** ${risk.maskRecommendation}.
- **Outdoor Play / Walks:** ${risk.outdoorWindow}.
- **Bedroom Air:** Run HEPA or a DIY box-fan carbon filter in sleeping areas 45 min before bedtime to lower overnight PM2.5 from ~${Math.round(pm25 * 0.7)} µg/m³ to < ${Math.max(15, Math.round(pm25 * 0.25))} µg/m³.
- **Diet & Hydration:** Warm fluids, citrus/amla (Vitamin C), and turmeric-ginger help reduce airway inflammation.`;
  }

  if (q.includes('exercise') || q.includes('jog') || q.includes('run') || q.includes('walk')) {
    return `### 🏃 Exercise Guidance at AQI ${aqi} (${level.label})

During moderate-to-vigorous exercise, your breathing rate rises from ~8 L/min to **60–100 L/min**, pulling fine PM2.5 deep into alveoli.

- **Recommendation:** ${aqi > 150 ? '**Move workouts indoors today.**' : aqi > 100 ? '**Shift to low-intensity indoor workouts or brief midday walks away from traffic.**' : '**Safe for outdoor exercise** — prefer parks away from busy roads.'}
- **Direct Impact:** Switching a 45-min outdoor run to indoor yoga/HIIT at AQI ${aqi} prevents roughly **${Math.round(pm25 * 2.5)} µg** of acute PM2.5 lung deposition.`;
  }

  if (q.includes('plant') || q.includes('indoor') || q.includes('home') || q.includes('purif')) {
    return buildContextualIndoorAdvice({ ...ctx, roomType: 'home', budget: 'low' });
  }

  return `### 🛡️ VāyuGuard Guidance for ${city} (Current AQI: ${aqi} · ${level.label})

**Quick Win Right Now:** ${aqi > 150 ? 'Keep exterior windows sealed, switch vehicle AC to recirculate, and wet-mop entryways to prevent settled PM2.5 (~' + Math.round(pm25) + ' µg/m³ outdoors) from resuspending indoors.' : 'Ventilate briefly during mid-day low-traffic hours and use public transit or carpooling to cut emissions.'}

- **Current PM2.5 Equivalent:** ~${pm25.toFixed(1)} µg/m³ (WHO 24h guideline is 15 µg/m³).
- **Recommended Routine:** Avoid peak morning/evening inversion (7–10 AM, 6–9 PM) for outdoor errands.
- **Impact of 3 Smart Swaps Today:** Indoor workouts + pre-cooking exhaust + shared transit saves **~${Math.round(pm25 * 0.55)} µg/m³** personal PM2.5 exposure and **~2.4 kg CO₂**.`;
}
