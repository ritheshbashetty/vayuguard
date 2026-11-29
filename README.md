# VāyuGuard — AI-Powered Winter Smog Defense System

**Live Deployed App:** [https://vayuguard-pi.vercel.app](https://vayuguard-pi.vercel.app)  
**GitHub Repository:** [https://github.com/ritheshbashetty/vayuguard](https://github.com/ritheshbashetty/vayuguard)

**VāyuGuard** is a GenAI-powered assistant designed to help urban families and communities navigate severe winter smog and urban air pollution. It combines real-time AQI telemetry, a multi-factor family vulnerability decision engine, and Google Gemini AI to deliver tailored low-emission daily routines, science-backed indoor air quality hacks, and sustainable alternatives — while clearly quantifying the direct health and carbon impact of every choice.

---

## 1. Chosen Vertical

**Vertical:** *Urban Family & Community Winter Smog Protection & Daily Routine Optimization*

Winter temperature inversions in dense urban centers (such as Delhi NCR, Lahore, Beijing, and Dhaka) trap PM2.5, NO₂, and combustion aerosols at breathing height, often pushing AQI past 250–400. Generic AQI numbers fail families because:
- A "Moderate" or "Unhealthy for Sensitive Groups" reading affects an asthmatic child or 70-year-old grandparent far more severely than a healthy adult.
- People spend ~90% of winter indoors, where cooking, sweeping, and leaky window gaps can push indoor PM2.5 to 2–5× outdoor levels.
- Families need actionable, low-cost alternatives paired with **clear, measurable impact** (e.g., *µg/m³ PM2.5 avoided*, *kg CO₂ saved*, *lung intake reduction*).

VāyuGuard is built specifically around this household persona.

---

## 2. Approach & Logical Decision-Making

VāyuGuard uses a **Hybrid Intelligence Architecture** pairing **Google Gemini 2.0 Flash** with a deterministic **Multi-Factor Smog Decision Engine** (`src/lib/decision-engine.ts`):

1. **Family Vulnerability Multiplier (`assessFamilyRisk`)**:
   - Inspects household composition for high-risk groups:
     - Children under 12 (`+0.25×`)
     - Older adults 60+ (`+0.25×`)
     - Respiratory/cardiac sensitivities like asthma, COPD, or pregnancy (`+0.35×`)
   - Computes an **Effective Household AQI** (`AQI × vulnerabilityScore`, capped at `2.0×`) so alerts, mask mandates (N95/N99), and outdoor activity windows tighten automatically for vulnerable homes.
2. **Diurnal & Lifestyle Routine Optimization (`buildContextualRoutine`)**:
   - Accounts for winter thermal inversion peaks (typically **6:30–9:30 AM** and **5:30–9:00 PM**) vs. mid-day boundary-layer mixing (**1:00–3:30 PM**).
   - Adapts commute, ventilation, cooking, and exercise advice across 6 lifestyles (`working professional`, `work from home`, `student`, `homemaker`, `retired`, `outdoor worker`).
3. **Direct Impact Quantification Engine (`src/lib/impact-calculator.ts` & `src/lib/utils.ts`)**:
   - **Breath Exposure Calculator**: Converts AQI to PM2.5 concentration (µg/m³) via EPA piecewise linear breakpoints and models daily lung intake at a 15 L/min breathing rate across indoor and outdoor minutes.
   - **Swap Impact Comparisons**: Translates avoided PM2.5 and CO₂ into tangible metrics (tree-days equivalent, liters of air cleaned, domestic flight offsets, and city-wide ripple effects).
4. **Resilient Fallback**:
   - When `GEMINI_API_KEY` is configured, AI routes query Gemini 2.0 Flash with structured household + AQI context.
   - If the API key is missing, rate-limited, or offline, requests seamlessly fall back to the deterministic Decision Engine so the application remains 100% functional without errors.

---

## 3. How the Solution Works

### Core Modules
| Route | Module | Functionality |
|---|---|---|
| `/` | **Landing & Live Ticker** | Overview of winter smog crisis, 6 defense modules, and animated smog particle density scaled to AQI |
| `/dashboard` | **Air Quality Command Center** | City search + GPS geolocation, live/demo WAQI pollutant breakdown (PM2.5, PM10, NO₂, O₃, CO vs. WHO limits), Family Risk bar, 7-day forecast, context-aware AI chat, and loggable high-impact actions |
| `/routines` | **Green Routine Builder** | Interactive household & lifestyle configurator generating hour-by-hour low-emission schedules + **Sustainable Alternatives & Direct Impact Explorer** |
| `/indoor` | **Indoor Air Quality Lab** | Room-filtered (Bedroom, Living, Kitchen, Office) DIY protocols + interactive **Live Room PM2.5 Impact Simulator** + AI room advisor |
| `/impact` | **Impact Dashboard** | Interactive Breath Exposure Calculator, Karma score, action logger, and 500k-household city-wide ripple simulator |
| `/community` | **Community SmogMap** | Hyperlocal pollution hotspot reporting with upvotes, clean-air community challenges, and household leaderboard |

### API Endpoints
- `GET /api/aqi` — Fetches live air-quality telemetry via WAQI (when `WAQI_API_TOKEN` is configured) or keyless real-time **Open-Meteo Air Quality, Weather & Geocoding APIs** by `city` or `lat`/`lng`, with deterministic winter-smog fallback for offline resilience.
- `POST /api/gemini` — Validates inputs and dispatches `chat`, `routine`, `indoor`, or `alternatives` requests to Gemini AI with Decision Engine fallback.
- `POST /api/recommendations` — Computes household vulnerability score and returns 6 prioritized, quantified action cards.

---

## 4. Assumptions Made

1. **Breathing Rate & Exposure Modeling**: The Breath Exposure Calculator assumes an average resting/light-activity minute ventilation of **15 L/min** (`calculateBreathExposure` in `src/lib/utils.ts`). During vigorous outdoor exercise, intake multiplies significantly, which is reflected in the routine engine's exercise guidance.
2. **Diurnal Inversion Pattern**: Winter urban smog routines assume standard radiative cooling/boundary-layer cycles where ground-level PM2.5 peaks during early morning (7–10 AM) and evening rush/inversion (5–9 PM), with better vertical mixing in early afternoon (1–3:30 PM).
3. **Emission & Tree Equivalents**: Transport baselines assume ~0.21 kg CO₂/km and ~0.03 mg PM2.5/km for a typical passenger car; tree absorption uses ~22 kg CO₂/year per mature tree.
4. **Offline/Demo Resilience**: When `WAQI_API_TOKEN` or `GEMINI_API_KEY` are not supplied in `.env.local`, the app operates with deterministic city profiles and the local Decision Engine rather than failing.
5. **Client State & Persistence**: Logged green actions persist locally in `localStorage` (`vayuguard_impact_actions_v1`) with strict schema validation; community reports and joined challenges are managed in client React state for lightweight, zero-database deployment under the 10 MB repository limit.

---

## 5. Security, Accessibility & Testing

- **Security**: Strict input validation & bounded payload checks (`src/lib/validation.ts`) block malformed city names, out-of-range coordinates, oversized/malformed JSON payloads, and control characters; HTTP security headers (`Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Strict-Transport-Security`, `Cross-Origin-Opener-Policy`) are enforced in `next.config.js`; pure React rendering (`FormattedText.tsx`) avoids `dangerouslySetInnerHTML` XSS risks; `npm audit` reports **0 vulnerabilities**.
- **Accessibility**: Skip-to-content link, semantic landmarks (`header`, `nav`, `main`, `aside`), consistent heading hierarchy (`h1 -> h2 -> h3`), `aria-hidden="true"` on decorative icons, `aria-live="polite"` regions, `role="progressbar"` metrics, keyboard-navigable `tablist`/`tabpanel` controls (`community/page.tsx`), `aria-controls` accordions, visible `focus-visible` rings, and `prefers-reduced-motion` fallbacks.
- **Automated Tests & Typechecking**: 17 unit, React component SSR, mocked external-fetch, and API integration tests across `tests/core.test.ts`, `tests/api.test.ts`, `tests/aqi-service.test.ts`, and `tests/components.test.ts`, enforced alongside `tsc --noEmit`, ESLint 9 (`eslint-config-next`), and Next.js 16 production builds in CI.

---

## 6. Local Setup & Verification

### Prerequisites
- Node.js 20+ (tested on Node 24)
- Optional: `GEMINI_API_KEY` ([Google AI Studio](https://aistudio.google.com/apikey)) and `WAQI_API_TOKEN` ([WAQI Data Platform](https://aqicn.org/data-platform/token/))

### Run Locally
```bash
npm install
cp .env.example .env.local   # Optional: add your API keys
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

### Run Tests & Production Build
```bash
npm run typecheck
npm test
npm run lint
npm run build
```
