import test from 'node:test';
import assert from 'node:assert/strict';

import {
  getAQILevel,
  getAQIColor,
  getAQIGradient,
  aqiToPM25,
  pm25ToAQI,
  calculateBreathExposure,
  calculateKarmaPoints,
  formatNumber,
} from '@/lib/utils';
import {
  calculateTransportImpact,
  calculateCookingImpact,
  calculateTotalImpact,
  getImpactComparison,
} from '@/lib/impact-calculator';
import {
  assessFamilyRisk,
  buildContextualRoutine,
  buildContextualIndoorAdvice,
  buildContextualAlternatives,
  buildContextualChatResponse,
  buildContextAwareRecommendations,
} from '@/lib/decision-engine';
import {
  sanitizeCity,
  sanitizeText,
  sanitizeStringArray,
  clampNumber,
  validateCoordinates,
  isValidGeminiType,
} from '@/lib/validation';
import { aggregateDailyForecast, getDemoAQIData } from '@/lib/aqi-service';

test('AQI threshold classification, colors, gradients, and PM2.5 <-> AQI conversions', () => {
  assert.equal(getAQILevel(35).level, 'good');
  assert.equal(getAQILevel(80).level, 'moderate');
  assert.equal(getAQILevel(125).level, 'unhealthy-sg');
  assert.equal(getAQILevel(175).level, 'unhealthy');
  assert.equal(getAQILevel(285).level, 'very-unhealthy');
  assert.equal(getAQILevel(420).level, 'hazardous');

  assert.equal(getAQIColor(35), '#00e400');
  assert.ok(getAQIGradient(320).includes('red'));

  const pm25 = aqiToPM25(200);
  assert.ok(pm25 > 140 && pm25 <= 155, `Expected PM2.5 near 150, got ${pm25}`);
  assert.ok(pm25ToAQI(12) >= 49 && pm25ToAQI(12) <= 51);
  assert.ok(pm25ToAQI(200) > 200);
});

test('Breath exposure, karma points, and number formatting', () => {
  const highExposure = calculateBreathExposure(120, 600, 300, 60);
  const lowExposure = calculateBreathExposure(20, 700, 300, 30);
  assert.ok(highExposure > lowExposure);
  assert.equal(calculateKarmaPoints(4, 3, 25), 40 + 15 + 50);
  assert.equal(formatNumber(1500, 1), '1.5K');
  assert.equal(formatNumber(2500000, 1), '2.5M');
});

test('Impact calculator accurately quantifies transport, cooking, and total metrics', () => {
  const transit = calculateTransportImpact(10, 'public-transit');
  assert.ok(transit.pm25Saved > 0);
  assert.ok(transit.co2Saved > 2);

  const car = calculateTransportImpact(10, 'car');
  assert.equal(car.pm25Saved, 0);

  const induction = calculateCookingImpact(2, 'induction');
  assert.ok(induction.pm25Saved > 0.25);

  const wood = calculateCookingImpact(2, 'wood');
  assert.ok(wood.pm25Saved < 0);

  const totals = calculateTotalImpact([
    {
      id: 'a1',
      date: new Date().toISOString().split('T')[0],
      action: 'Metro commute',
      category: 'transport',
      pm25Impact: 20,
      co2Impact: 3.0,
      points: 20,
    },
  ]);
  assert.equal(totals.totalPM25Avoided, 20);
  assert.equal(totals.karmaPoints, 20);
  assert.equal(totals.streak, 1);

  const comparisons = getImpactComparison(60, 3.0);
  assert.ok(comparisons.length >= 3);
});

test('Decision engine escalates risk for vulnerable family members and builds recommendations', () => {
  const baseline = assessFamilyRisk(160, ['2 adults']);
  const vulnerable = assessFamilyRisk(160, ['2 adults', '1 child (age 6, asthma)', '1 elderly (age 72)']);

  assert.equal(baseline.vulnerabilityScore, 1.0);
  assert.ok(vulnerable.vulnerabilityScore > 1.5);
  assert.ok(vulnerable.effectiveAQI > baseline.effectiveAQI);
  assert.equal(vulnerable.riskLabel, 'Critical Protection');

  const recs = buildContextAwareRecommendations(260, vulnerable.effectiveAQI, 'work from home');
  assert.equal(recs.length, 6);
  assert.ok(recs[2].title.includes('Drafts'));
});

test('Decision engine builds personalized routine, indoor advice, alternatives, and chat fallback', () => {
  const routine = buildContextualRoutine({
    aqi: 285,
    city: 'Delhi',
    lifestyle: 'working professional',
    familyMembers: ['2 adults', '1 child (age 8)'],
  });
  assert.ok(routine.includes('Delhi'));
  assert.ok(routine.includes('Quick Win Right Now'));
  assert.ok(routine.includes('Estimated PM2.5 Exposure Avoided'));

  const indoor = buildContextualIndoorAdvice({ aqi: 240, city: 'Delhi', roomType: 'bedroom', budget: 'low' });
  assert.ok(indoor.includes('bedroom'));
  assert.ok(indoor.includes('Corsi-Rosenthal'));

  const alts = buildContextualAlternatives('Daily solo car drive', { aqi: 220, city: 'Delhi' });
  assert.ok(alts.includes('Public Transit'));

  const chatExercise = buildContextualChatResponse('Should I jog outside today?', { aqi: 280, city: 'Delhi' });
  assert.ok(chatExercise.includes('indoors'));

  const chatKids = buildContextualChatResponse('How to protect my child?', { aqi: 260, city: 'Delhi' });
  assert.ok(chatKids.includes('Family'));
});

test('Validation helpers reject malformed inputs and clamp ranges', () => {
  assert.equal(sanitizeCity('Delhi', 'delhi'), 'Delhi');
  assert.equal(sanitizeCity('Delhi<script>alert(1)</script>', 'delhi'), 'delhi');
  assert.equal(sanitizeText('  hello\u0000world  ', 20), 'hello world');
  assert.deepEqual(sanitizeStringArray(['  a ', '', 42, 'b'], 2), ['a']);
  assert.equal(clampNumber(999, 0, 500, 100), 500);
  assert.equal(clampNumber('bad', 0, 500, 100), 100);
  assert.deepEqual(validateCoordinates('28.6', '77.2'), { lat: 28.6, lng: 77.2 });
  assert.equal(validateCoordinates('95', '77.2'), null);
  assert.equal(isValidGeminiType('routine'), true);
  assert.equal(isValidGeminiType('malicious'), false);
});

test('AQI service aggregates forecasts and provides deterministic demo telemetry', () => {
  const daily = aggregateDailyForecast(
    ['2026-11-29T06:00', '2026-11-29T14:00', '2026-11-30T06:00', '2026-11-30T14:00'],
    [240, 160, 200, 140]
  );
  assert.equal(daily.length, 2);
  assert.deepEqual(daily[0], { day: '2026-11-29', avg: 200, max: 240, min: 160 });

  const demo = getDemoAQIData('delhi');
  assert.equal(demo.aqi, 285);
  assert.equal(demo.forecast?.daily.pm25?.length, 7);
});
