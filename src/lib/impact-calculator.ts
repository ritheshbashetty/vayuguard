import type { ImpactMetrics, ImpactAction } from '@/types';

const PM25_PER_KM_CAR = 0.03;
const CO2_PER_KM_CAR = 0.21;
const PM25_PER_GAS_COOKING_HOUR = 0.15;
const CO2_PER_GAS_COOKING_HOUR = 0.17;
const TREE_CO2_ABSORPTION_KG_YEAR = 22;

export function calculateTransportImpact(
  commuteKm: number,
  mode: 'car' | 'bike' | 'public-transit' | 'walk' | 'wfh'
): { pm25Saved: number; co2Saved: number } {
  const carBaseline = {
    pm25: commuteKm * PM25_PER_KM_CAR * 2,
    co2: commuteKm * CO2_PER_KM_CAR * 2,
  };

  const reductions: Record<string, { pm25: number; co2: number }> = {
    car: { pm25: 0, co2: 0 },
    bike: { pm25: carBaseline.pm25 * 1.0, co2: carBaseline.co2 * 1.0 },
    'public-transit': { pm25: carBaseline.pm25 * 0.7, co2: carBaseline.co2 * 0.65 },
    walk: { pm25: carBaseline.pm25 * 1.0, co2: carBaseline.co2 * 1.0 },
    wfh: { pm25: carBaseline.pm25 * 1.0, co2: carBaseline.co2 * 1.0 },
  };

  return {
    pm25Saved: reductions[mode]?.pm25 || 0,
    co2Saved: reductions[mode]?.co2 || 0,
  };
}

export function calculateCookingImpact(
  hoursPerDay: number,
  fuel: 'gas' | 'electric' | 'induction' | 'wood'
): { pm25Saved: number; co2Saved: number } {
  const gasBaseline = {
    pm25: hoursPerDay * PM25_PER_GAS_COOKING_HOUR,
    co2: hoursPerDay * CO2_PER_GAS_COOKING_HOUR,
  };

  const reductions: Record<string, { pm25: number; co2: number }> = {
    gas: { pm25: 0, co2: 0 },
    electric: { pm25: gasBaseline.pm25 * 0.8, co2: gasBaseline.co2 * 0.4 },
    induction: { pm25: gasBaseline.pm25 * 0.95, co2: gasBaseline.co2 * 0.5 },
    wood: { pm25: -gasBaseline.pm25 * 2, co2: -gasBaseline.co2 * 1.5 },
  };

  return {
    pm25Saved: reductions[fuel]?.pm25 || 0,
    co2Saved: reductions[fuel]?.co2 || 0,
  };
}

export function co2ToTrees(co2Kg: number): number {
  return co2Kg / (TREE_CO2_ABSORPTION_KG_YEAR / 365);
}

export function pm25ToHealthDays(pm25Avoided: number): number {
  return pm25Avoided * 0.001;
}

export function calculateTotalImpact(actions: ImpactAction[]): ImpactMetrics {
  const totals = actions.reduce(
    (acc, action) => ({
      pm25: acc.pm25 + action.pm25Impact,
      co2: acc.co2 + action.co2Impact,
      points: acc.points + action.points,
    }),
    { pm25: 0, co2: 0, points: 0 }
  );

  const sortedDates = Array.from(new Set(actions.map(a => a.date))).sort().reverse();
  let streak = 0;
  for (let i = 0; i < sortedDates.length; i++) {
    const expectedDate = new Date(Date.now() - i * 86400000).toISOString().split('T')[0];
    if (sortedDates[i] === expectedDate) streak++;
    else break;
  }

  return {
    totalPM25Avoided: totals.pm25,
    totalCO2Saved: totals.co2,
    treesEquivalent: co2ToTrees(totals.co2),
    healthDaysGained: pm25ToHealthDays(totals.pm25),
    moneySaved: totals.co2 * 15,
    karmaPoints: totals.points,
    streak,
    communityRank: Math.max(1, Math.floor(100 - totals.points / 10)),
  };
}

export function getImpactComparison(pm25Saved: number, co2Saved: number): string[] {
  const comparisons: string[] = [];

  if (co2Saved > 0) {
    const trees = co2ToTrees(co2Saved);
    comparisons.push(`🌳 Equivalent to planting ${trees.toFixed(1)} trees`);
  }
  if (co2Saved > 1) {
    const flights = co2Saved / 255;
    comparisons.push(`✈️ Offset ${(flights * 100).toFixed(0)}% of a domestic flight`);
  }
  if (pm25Saved > 10) {
    comparisons.push(`💨 Cleaned ${(pm25Saved * 100).toFixed(0)} liters of air`);
  }
  if (pm25Saved > 50) {
    comparisons.push(`🫁 Saved your lungs from ${pm25Saved.toFixed(0)}µg of fine particles`);
  }

  return comparisons;
}
