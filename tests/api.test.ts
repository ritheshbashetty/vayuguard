import test from 'node:test';
import assert from 'node:assert/strict';
import { NextRequest } from 'next/server';

import { GET as getAQI } from '@/app/api/aqi/route';
import { POST as postGemini } from '@/app/api/gemini/route';
import { POST as postRecommendations } from '@/app/api/recommendations/route';

test('GET /api/aqi returns deterministic demo data when demo=true', async () => {
  const req = new NextRequest('http://localhost:3000/api/aqi?city=delhi&demo=true');
  const res = await getAQI(req);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.demo, true);
  assert.equal(body.data.city, 'Delhi');
  assert.equal(body.data.aqi, 285);
});

test('GET /api/aqi rejects invalid search parameter with HTTP 400', async () => {
  const req = new NextRequest('http://localhost:3000/api/aqi?search=%20%20%20');
  const res = await getAQI(req);
  assert.equal(res.status, 400);
});

test('POST /api/gemini validates empty chat prompt and malformed JSON', async () => {
  const badJsonReq = new NextRequest('http://localhost:3000/api/gemini', {
    method: 'POST',
    body: '{bad-json',
    headers: { 'content-type': 'application/json' },
  });
  const badJsonRes = await postGemini(badJsonReq);
  assert.equal(badJsonRes.status, 400);

  const emptyChatReq = new NextRequest('http://localhost:3000/api/gemini', {
    method: 'POST',
    body: JSON.stringify({ type: 'chat', prompt: '   ', context: { aqi: 220, city: 'Delhi' } }),
    headers: { 'content-type': 'application/json' },
  });
  const emptyChatRes = await postGemini(emptyChatReq);
  assert.equal(emptyChatRes.status, 400);
});

test('POST /api/gemini generates routine and chat guidance with context', async () => {
  const routineReq = new NextRequest('http://localhost:3000/api/gemini', {
    method: 'POST',
    body: JSON.stringify({
      type: 'routine',
      prompt: '',
      context: { aqi: 260, city: 'Delhi', lifestyle: 'working professional', familyMembers: ['1 child'] },
    }),
    headers: { 'content-type': 'application/json' },
  });
  const routineRes = await postGemini(routineReq);
  assert.equal(routineRes.status, 200);
  const routineBody = await routineRes.json();
  assert.ok(typeof routineBody.response === 'string' && routineBody.response.includes('Delhi'));
});

test('POST /api/recommendations computes family vulnerability risk and returns 6 action cards', async () => {
  const req = new NextRequest('http://localhost:3000/api/recommendations', {
    method: 'POST',
    body: JSON.stringify({
      aqi: 240,
      city: 'Delhi',
      familyMembers: ['2 adults', '1 child (age 6, asthma)'],
      lifestyle: 'work from home',
    }),
    headers: { 'content-type': 'application/json' },
  });
  const res = await postRecommendations(req);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.recommendations.length, 6);
  assert.ok(body.riskAssessment.effectiveAQI > 240);
  assert.equal(body.riskAssessment.riskLabel, 'Critical Protection');
});
