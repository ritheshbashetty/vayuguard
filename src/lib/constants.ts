export const INDOOR_HACKS = [
  {
    id: '1',
    title: 'DIY Activated Carbon Filter',
    description: 'Build an effective air filter using a box fan and activated carbon cloth for under $25.',
    roomType: ['living', 'bedroom'] as const,
    effectiveness: 78,
    cost: 'low' as const,
    materials: ['Box fan', 'Activated carbon filter cloth', 'Duct tape', 'Scissors'],
    steps: [
      'Cut the carbon filter cloth to match the fan size',
      'Attach the filter securely to the intake side of the fan using duct tape',
      'Seal edges to prevent air bypass',
      'Run on medium speed for best filtration-to-noise ratio',
      'Replace filter cloth every 2-3 months'
    ],
    scienceBehind: 'Activated carbon adsorbs VOCs and gaseous pollutants through chemical attraction, while the dense weave traps PM2.5 particles. Studies show this reduces indoor PM2.5 by up to 78%.',
    pm25ReductionPercent: 78,
  },
  {
    id: '2',
    title: 'Strategic Cross-Ventilation',
    description: 'Time your ventilation to when outdoor AQI is lowest (typically 2-5 AM and after rain).',
    roomType: ['living', 'bedroom', 'kitchen'] as const,
    effectiveness: 60,
    cost: 'free' as const,
    materials: [] as string[],
    steps: [
      'Check AQI forecast for the lowest readings (usually early morning)',
      'Open windows on opposite sides of your home for cross-flow',
      'Ventilate for 15-20 minutes during low-AQI windows',
      'Close windows and seal gaps when AQI rises above 100',
      'Use damp towels at window cracks during high-AQI periods'
    ],
    scienceBehind: 'Cross-ventilation creates a pressure differential that flushes indoor pollutants. Timing ventilation to low-AQI periods reduces indoor PM2.5 by 40-60% compared to random ventilation.',
    pm25ReductionPercent: 60,
  },
  {
    id: '3',
    title: 'NASA Air-Purifying Plant Wall',
    description: 'Create a living wall with NASA-recommended air-purifying plants that remove up to 87% of toxins in 24 hours.',
    roomType: ['living', 'bedroom', 'office'] as const,
    effectiveness: 45,
    cost: 'medium' as const,
    materials: ['Snake Plant (3-4)', 'Peace Lily (2-3)', 'Spider Plant (3-4)', 'Pothos (2-3)', 'Areca Palm (1-2)', 'Wall-mounted planters'],
    steps: [
      'Place 1 plant per 100 sq ft of room space',
      'Position Snake Plants in bedrooms (they release O₂ at night)',
      'Put Peace Lilies in high-humidity areas (bathrooms, kitchens)',
      'Use Spider Plants near windows for maximum photosynthesis',
      'Water regularly and mist leaves to enhance particulate capture'
    ],
    scienceBehind: "NASA's Clean Air Study showed specific plants remove benzene, formaldehyde, trichloroethylene, xylene, and ammonia. Leaf stomata absorb gaseous pollutants while leaf surfaces trap particulate matter.",
    pm25ReductionPercent: 45,
  },
  {
    id: '4',
    title: 'Wet Mopping Protocol',
    description: 'Strategic wet mopping captures settled PM2.5 particles instead of re-suspending them like dry sweeping.',
    roomType: ['living', 'bedroom', 'kitchen', 'office'] as const,
    effectiveness: 55,
    cost: 'free' as const,
    materials: ['Microfiber mop', 'Water with mild vinegar solution'],
    steps: [
      'Wet mop floors twice daily during high-smog days',
      'Use microfiber cloths on surfaces (traps 99% of particles)',
      'NEVER dry sweep — it re-suspends settled PM2.5',
      'Add 1 tbsp vinegar per liter of water for antibacterial action',
      'Focus on entryways where outdoor particles concentrate'
    ],
    scienceBehind: 'Settled PM2.5 particles become airborne again when disturbed by dry sweeping or walking. Wet mopping uses surface tension to capture and remove particles, reducing re-suspension by 90%.',
    pm25ReductionPercent: 55,
  },
  {
    id: '5',
    title: 'Kitchen Ventilation Optimization',
    description: 'Cooking generates PM2.5 levels 3-5x higher than outdoor smog. Proper ventilation is critical.',
    roomType: ['kitchen'] as const,
    effectiveness: 70,
    cost: 'low' as const,
    materials: ['Exhaust fan or chimney', 'Lid for pots', 'Induction cooktop (optional)'],
    steps: [
      'Always use exhaust fan BEFORE starting to cook (creates negative pressure)',
      'Keep exhaust running 15 min after cooking ends',
      'Use lids on pots to reduce particulate generation by 60%',
      'Switch from gas to induction cooking (reduces PM2.5 by 50%)',
      'Avoid deep frying during high-AQI days'
    ],
    scienceBehind: 'Gas cooking produces NO₂ at levels 2-5x WHO guidelines. Oil heating above smoke point generates acrolein and fine particles. Pre-running exhaust creates negative pressure that pulls pollutants out before they disperse.',
    pm25ReductionPercent: 70,
  },
  {
    id: '6',
    title: 'Entry Zone Decontamination',
    description: 'Create a "clean zone" at your entrance to prevent outdoor PM2.5 from entering your home.',
    roomType: ['living'] as const,
    effectiveness: 40,
    cost: 'low' as const,
    materials: ['Shoe rack (outdoor)', 'Damp doormat', 'Coat hooks', 'Air curtain (optional)'],
    steps: [
      'Remove shoes outside the door — shoe soles carry heavy metals and PM2.5',
      'Place a damp doormat at the entrance to trap particles',
      'Hang outdoor clothing near the door, do not bring to bedrooms',
      'Wipe pets\' paws with damp cloth before they enter',
      'Consider an air curtain for the main entrance during severe smog'
    ],
    scienceBehind: 'Studies show 80% of indoor particulate contamination enters through doors. Shoes track in lead, pesticides, and PM2.5. A decontamination zone reduces indoor PM levels by 30-40%.',
    pm25ReductionPercent: 40,
  },
];

export const SUSTAINABLE_ALTERNATIVES = [
  { current: 'Driving alone to work', alternative: 'Carpooling or public transit', co2Reduction: 2.4, pm25Reduction: 15 },
  { current: 'Gas cooking', alternative: 'Induction cooking', co2Reduction: 1.2, pm25Reduction: 50 },
  { current: 'Burning crop residue', alternative: 'Composting or bio-pellets', co2Reduction: 5.0, pm25Reduction: 90 },
  { current: 'Diesel generator', alternative: 'Solar + battery backup', co2Reduction: 8.5, pm25Reduction: 95 },
  { current: 'Incense/dhoop daily', alternative: 'Essential oil diffuser', co2Reduction: 0.3, pm25Reduction: 85 },
  { current: 'Open-window commute', alternative: 'AC + recirculate mode', co2Reduction: 0, pm25Reduction: 70 },
  { current: 'Dry sweeping floors', alternative: 'Wet mopping', co2Reduction: 0, pm25Reduction: 55 },
  { current: 'Morning outdoor jog', alternative: 'Indoor HIIT or yoga', co2Reduction: 0, pm25Reduction: 100 },
];

export const DEMO_CITIES = [
  { name: 'Delhi', lat: 28.6139, lng: 77.2090 },
  { name: 'Beijing', lat: 39.9042, lng: 116.4074 },
  { name: 'Lahore', lat: 31.5204, lng: 74.3587 },
  { name: 'Dhaka', lat: 23.8103, lng: 90.4125 },
  { name: 'Mumbai', lat: 19.0760, lng: 72.8777 },
  { name: 'Kolkata', lat: 22.5726, lng: 88.3639 },
  { name: 'Karachi', lat: 24.8607, lng: 67.0011 },
  { name: 'Chengdu', lat: 30.5728, lng: 104.0668 },
];

export const HEALTH_TIPS_BY_AQI: Record<string, string[]> = {
  good: [
    'Great day for outdoor activities!',
    'Open windows for natural ventilation',
    'Perfect weather for a family walk or jog',
  ],
  moderate: [
    'Sensitive individuals should consider reducing prolonged outdoor exertion',
    'Keep medications handy if you have asthma',
    'Good time for quick outdoor errands',
  ],
  'unhealthy-sg': [
    'Children and elderly should limit outdoor time',
    'Use N95 masks if going outdoors',
    'Run air purifiers on medium setting',
    'Avoid exercising outdoors',
  ],
  unhealthy: [
    'Everyone should reduce outdoor exposure',
    'Keep all windows closed',
    'Run air purifiers on high',
    'Use recirculation mode in vehicles',
    'Postpone non-essential outdoor activities',
  ],
  'very-unhealthy': [
    'Stay indoors as much as possible',
    'Seal gaps in windows and doors',
    'Use N95/N99 masks if you must go out',
    'Monitor health symptoms closely',
    'Keep emergency medications accessible',
  ],
  hazardous: [
    'EMERGENCY: Do not go outdoors',
    'Seal all entry points, use wet towels at gaps',
    'Run all air purifiers on maximum',
    'Have emergency contacts ready',
    'Consider temporary relocation if possible',
    'Monitor for breathing difficulties',
  ],
};
