import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import FormattedText from '@/components/shared/FormattedText';
import AQIGaugeCard from '@/components/dashboard/AQIGaugeCard';
import PollutantBreakdown from '@/components/dashboard/PollutantBreakdown';
import HackCard from '@/components/indoor/HackCard';
import BreathExposureCalculator from '@/components/impact/BreathExposureCalculator';
import IndoorSimulator from '@/components/indoor/IndoorSimulator';
import { getAQILevel } from '@/lib/utils';
import { INDOOR_HACKS } from '@/lib/constants';
import { getDemoAQIData } from '@/lib/aqi-service';

test('FormattedText safely renders markdown headings, bullets, and bold text without HTML injection', () => {
  const html = renderToStaticMarkup(
    React.createElement(FormattedText, {
      text: '## Heading\n- **Quick Win:** Safe <script>alert(1)</script> text',
    })
  );
  assert.ok(html.includes('<h2'));
  assert.ok(html.includes('<strong'));
  assert.ok(!html.includes('<script>alert(1)</script>'));
  assert.ok(html.includes('&lt;script&gt;'));
});

test('AQIGaugeCard and PollutantBreakdown render live AQI telemetry and ARIA progressbars', () => {
  const aqiData = getDemoAQIData('delhi');
  const level = getAQILevel(aqiData.aqi);

  const gaugeHtml = renderToStaticMarkup(
    React.createElement(AQIGaugeCard, {
      aqiData,
      aqiLevel: level,
      riskAssessment: {
        vulnerabilityScore: 1.6,
        riskLabel: 'Critical Protection',
        effectiveAQI: 456,
        vulnerableGroups: ['Children'],
        maskRecommendation: 'N99 recommended',
        outdoorWindow: 'Stay indoors',
      },
      loading: false,
    })
  );
  assert.ok(gaugeHtml.includes('285'));
  assert.ok(gaugeHtml.includes('Delhi'));
  assert.ok(gaugeHtml.includes('N99 recommended'));

  const breakdownHtml = renderToStaticMarkup(
    React.createElement(PollutantBreakdown, { aqiData })
  );
  assert.ok(breakdownHtml.includes('role="progressbar"'));
  assert.ok(breakdownHtml.includes('PM2.5'));
  assert.ok(breakdownHtml.includes('Weather &amp; Dispersion'));
});

test('HackCard, IndoorSimulator, and BreathExposureCalculator render interactive controls accessibly', () => {
  const hackHtml = renderToStaticMarkup(
    React.createElement(HackCard, {
      hack: INDOOR_HACKS[0],
      isExpanded: true,
      onToggle: () => {},
    })
  );
  assert.ok(hackHtml.includes('aria-expanded="true"'));
  assert.ok(hackHtml.includes('DIY Activated Carbon Filter'));
  assert.ok(hackHtml.includes('The Science Behind It'));

  const simHtml = renderToStaticMarkup(
    React.createElement(IndoorSimulator, { outdoorAQI: 260 })
  );
  assert.ok(simHtml.includes('Unfiltered Room'));
  assert.ok(simHtml.includes('Protected Room'));

  const calcHtml = renderToStaticMarkup(
    React.createElement(BreathExposureCalculator, {
      outdoorMinutes: 60,
      indoorMinutes: 900,
      outdoorAQI: 250,
      indoorAQI: 80,
      onChange: () => {},
    })
  );
  assert.ok(calcHtml.includes('Breath Exposure Calculator'));
  assert.ok(calcHtml.includes('With VāyuGuard'));
});
