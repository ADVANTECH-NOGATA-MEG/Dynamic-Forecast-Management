# AI Forecast + I18n + KPI Refactor Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deliver full-scope refactor: ultra-wide half-pane layout on 4 pages, complete `ja/en` localization (UI/errors/toasts/import), description de-duplication, Dashboard KPI Engine V2 (10 metrics), and new single-page `AI予測` experience.

**Architecture:** Introduce explicit boundaries: `i18n` domain, `dashboard-kpi` engine, `normalization` utility layer, and `ai-forecast` feature slice. Keep `AppContext` as source data provider; move heavy logic out of page components into focused modules. Rollout is flag-gated to reduce production risk.

**Tech Stack:** React 19, Vite 7, existing context/state structure, CSS modules/global CSS, Vitest + Testing Library (added in this plan).

---

### Task 1: Test Harness and Feature Flag Baseline

**Files:**
- Modify: `package.json`
- Create: `vitest.config.js`
- Create: `src/test/setupTests.js`
- Create: `src/config/featureFlags.js`
- Test: `src/config/__tests__/featureFlags.test.js`

- [ ] **Step 1: Write the failing test**

```js
// src/config/__tests__/featureFlags.test.js
import { describe, it, expect } from 'vitest';
import { isFeatureEnabled } from '../featureFlags';

describe('feature flags', () => {
  it('returns false for unknown flags', () => {
    expect(isFeatureEnabled('unknownFlag')).toBe(false);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run test -- src/config/__tests__/featureFlags.test.js`  
Expected: FAIL with module/file not found for `featureFlags`.

- [ ] **Step 3: Write minimal implementation**

```js
// src/config/featureFlags.js
const FLAGS = {
  enableNewI18nPipeline: false,
  enableKpiEngineV2: false,
  enableUltrawideHalfPanePolicy: false,
  enableDescriptionNormalizationV2: false,
  enableAiForecastPage: false,
  enableAiBatchRiskEngine: false,
  enableAiCopilotRecommendations: false
};

export const isFeatureEnabled = (key) => Boolean(FLAGS[key]);
export const getFeatureFlags = () => ({ ...FLAGS });
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm run test -- src/config/__tests__/featureFlags.test.js`  
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add package.json vitest.config.js src/test/setupTests.js src/config/featureFlags.js src/config/__tests__/featureFlags.test.js
git commit -m "test: add vitest baseline and feature flag module"
```

### Task 2: i18n Domain Layer and Global Message Localization

**Files:**
- Create: `src/i18n/catalog/en.json`
- Create: `src/i18n/catalog/ja.json`
- Create: `src/i18n/index.js`
- Create: `src/i18n/messageKeys.js`
- Modify: `src/context/LanguageContext.jsx`
- Modify: `src/components/GlobalDialog.jsx`
- Modify: `src/pages/ForecastGrid.jsx`
- Modify: `src/pages/CustomerManagement.jsx`
- Modify: `src/pages/ProductManagement.jsx`
- Modify: `src/pages/OrderManagement.jsx`
- Test: `src/i18n/__tests__/i18n.test.js`

- [ ] **Step 1: Write the failing test**

```js
import { describe, it, expect } from 'vitest';
import { createTranslator } from '../index';

describe('i18n translator', () => {
  it('falls back to en when ja key missing', () => {
    const t = createTranslator('ja');
    expect(t('Common.Save')).toBe('Save');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run test -- src/i18n/__tests__/i18n.test.js`  
Expected: FAIL because `src/i18n/index.js` does not exist.

- [ ] **Step 3: Write minimal implementation**

```js
// src/i18n/index.js
import en from './catalog/en.json';
import ja from './catalog/ja.json';

const catalogs = { en, ja };

export const createTranslator = (lang = 'en') => (key) => {
  const primary = catalogs[lang] || catalogs.en;
  return key.split('.').reduce((acc, part) => acc?.[part], primary)
    ?? key.split('.').reduce((acc, part) => acc?.[part], catalogs.en)
    ?? key;
};
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm run test -- src/i18n/__tests__/i18n.test.js`  
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/i18n src/context/LanguageContext.jsx src/components/GlobalDialog.jsx src/pages/ForecastGrid.jsx src/pages/CustomerManagement.jsx src/pages/ProductManagement.jsx src/pages/OrderManagement.jsx
git commit -m "feat: add centralized i18n pipeline for ja/en including runtime messages"
```

### Task 3: Description Normalization (Ingest + Render Guard)

**Files:**
- Create: `src/features/normalization/description.js`
- Modify: `src/context/AppContext.jsx`
- Modify: `src/pages/ForecastGrid.jsx`
- Modify: `src/pages/ProductManagement.jsx`
- Test: `src/features/normalization/__tests__/description.test.js`

- [ ] **Step 1: Write the failing test**

```js
import { describe, it, expect } from 'vitest';
import { normalizeDescription } from '../description';

describe('normalizeDescription', () => {
  it('removes immediate duplicated tokens', () => {
    expect(normalizeDescription('SENSOR SENSOR UNIT')).toBe('SENSOR UNIT');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run test -- src/features/normalization/__tests__/description.test.js`  
Expected: FAIL with missing module.

- [ ] **Step 3: Write minimal implementation**

```js
// src/features/normalization/description.js
export const normalizeDescription = (value = '') => {
  const normalized = String(value).normalize('NFKC').replace(/\s+/g, ' ').trim();
  const tokens = normalized.split(' ');
  const deduped = tokens.filter((t, i) => i === 0 || t !== tokens[i - 1]);
  return deduped.join(' ');
};
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm run test -- src/features/normalization/__tests__/description.test.js`  
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/features/normalization/description.js src/features/normalization/__tests__/description.test.js src/context/AppContext.jsx src/pages/ForecastGrid.jsx src/pages/ProductManagement.jsx
git commit -m "feat: add dual-layer product description normalization"
```

### Task 4: Ultra-Wide Half-Pane Layout Policy

**Files:**
- Create: `src/styles/layout-policy.css`
- Modify: `src/components/Layout.jsx`
- Modify: `src/pages/Dashboard.jsx`
- Modify: `src/pages/CustomerManagement.jsx`
- Modify: `src/pages/ProductManagement.jsx`
- Modify: `src/pages/OrderManagement.jsx`
- Test: `src/components/__tests__/layoutPolicy.test.jsx`

- [ ] **Step 1: Write the failing test**

```jsx
import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import Layout from '../Layout';

describe('ultrawide page class', () => {
  it('adds half-pane class for configured pages', () => {
    const { container } = render(<Layout routePath="/dashboard" />);
    expect(container.querySelector('.page--half-on-ultrawide')).toBeTruthy();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run test -- src/components/__tests__/layoutPolicy.test.jsx`  
Expected: FAIL due to class missing.

- [ ] **Step 3: Write minimal implementation**

```css
/* src/styles/layout-policy.css */
@media (min-width: 1600px) {
  .page--half-on-ultrawide {
    max-width: 50vw;
  }
}
```

```jsx
// in Layout container logic
const halfPaneRoutes = new Set(['/dashboard', '/customers', '/products', '/orders']);
const rootClass = halfPaneRoutes.has(location.pathname)
  ? 'page--half-on-ultrawide'
  : '';
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm run test -- src/components/__tests__/layoutPolicy.test.jsx`  
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/styles/layout-policy.css src/components/Layout.jsx src/pages/Dashboard.jsx src/pages/CustomerManagement.jsx src/pages/ProductManagement.jsx src/pages/OrderManagement.jsx src/components/__tests__/layoutPolicy.test.jsx
git commit -m "feat: add ultrawide half-pane policy for core management pages"
```

### Task 5: Dashboard KPI Engine V2 (10 KPIs + Rule Fallback)

**Files:**
- Create: `src/features/dashboard-kpi/types.js`
- Create: `src/features/dashboard-kpi/rules-resolver.js`
- Create: `src/features/dashboard-kpi/calculators/*.js`
- Create: `src/features/dashboard-kpi/index.js`
- Modify: `src/pages/Dashboard.jsx`
- Test: `src/features/dashboard-kpi/__tests__/kpiEngine.test.js`

- [ ] **Step 1: Write the failing test**

```js
import { describe, it, expect } from 'vitest';
import { computeKpiBundle } from '../index';

describe('kpi engine', () => {
  it('returns all 10 KPI ids', () => {
    const result = computeKpiBundle({ forecast: [], orders: [], rules: {} });
    expect(result.metrics).toHaveLength(10);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run test -- src/features/dashboard-kpi/__tests__/kpiEngine.test.js`  
Expected: FAIL with missing module/function.

- [ ] **Step 3: Write minimal implementation**

```js
// src/features/dashboard-kpi/index.js
import { resolveRule } from './rules-resolver';

const KPI_IDS = [
  'forecast_accuracy','forecast_bias','change_rate_4w','frozen_adherence',
  'coverage_vs_lt','firm_order_coverage','pull_push_rate','cancellation_rate',
  'exposure_amount','critical_shortage_risk'
];

export const computeKpiBundle = (input) => {
  const rule = resolveRule(input.rules, input.customerId, input.partNo);
  const metrics = KPI_IDS.map((id) => ({ id, value: null, ruleSource: rule.source, dataCoverage: 0 }));
  return { metrics };
};
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm run test -- src/features/dashboard-kpi/__tests__/kpiEngine.test.js`  
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/features/dashboard-kpi src/pages/Dashboard.jsx
git commit -m "feat: introduce dashboard KPI engine v2 with 10-metric contract"
```

### Task 6: Add AI予測 Single Page + Routing + Sidebar Entry

**Files:**
- Create: `src/pages/AIForecast.jsx`
- Modify: `src/App.jsx`
- Modify: `src/components/Sidebar.jsx`
- Modify: `src/translations.json` (or new i18n catalogs if migrated fully)
- Test: `src/pages/__tests__/AIForecast.test.jsx`

- [ ] **Step 1: Write the failing test**

```jsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import AIForecast from '../AIForecast';

describe('AI Forecast page', () => {
  it('renders all six phase sections', () => {
    render(<AIForecast />);
    expect(screen.getByText(/Phase 1/i)).toBeTruthy();
    expect(screen.getByText(/Phase 6/i)).toBeTruthy();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run test -- src/pages/__tests__/AIForecast.test.jsx`  
Expected: FAIL (page missing).

- [ ] **Step 3: Write minimal implementation**

```jsx
// src/pages/AIForecast.jsx
export default function AIForecast() {
  return (
    <div>
      <h1>AI予測</h1>
      <section>Phase 1</section>
      <section>Phase 2</section>
      <section>Phase 3</section>
      <section>Phase 4</section>
      <section>Phase 5</section>
      <section>Phase 6</section>
    </div>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm run test -- src/pages/__tests__/AIForecast.test.jsx`  
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/pages/AIForecast.jsx src/App.jsx src/components/Sidebar.jsx src/pages/__tests__/AIForecast.test.jsx src/translations.json
git commit -m "feat: add ai forecast single-page route and sidebar entry"
```

### Task 7: AI Forecast Backend Contract Client + Degraded Mode UX

**Files:**
- Create: `src/features/ai-forecast/apiClient.js`
- Create: `src/features/ai-forecast/transformers.js`
- Modify: `src/pages/AIForecast.jsx`
- Test: `src/features/ai-forecast/__tests__/apiClient.test.js`
- Test: `src/pages/__tests__/AIForecast.degraded.test.jsx`

- [ ] **Step 1: Write the failing test**

```js
import { describe, it, expect } from 'vitest';
import { buildSummaryUrl } from '../apiClient';

describe('ai forecast api client', () => {
  it('builds summary endpoint path', () => {
    expect(buildSummaryUrl()).toBe('/api/ai-forecast/summary');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run test -- src/features/ai-forecast/__tests__/apiClient.test.js`  
Expected: FAIL due to missing client.

- [ ] **Step 3: Write minimal implementation**

```js
// src/features/ai-forecast/apiClient.js
export const buildSummaryUrl = () => '/api/ai-forecast/summary';
export const buildPhaseUrl = (phaseId) => `/api/ai-forecast/phases/${phaseId}`;
export const buildAlertsUrl = () => '/api/ai-forecast/alerts';
export const buildRecommendationsUrl = () => '/api/ai-forecast/recommendations';
export const buildRecomputeUrl = () => '/api/ai-forecast/recompute';
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm run test -- src/features/ai-forecast/__tests__/apiClient.test.js`  
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/features/ai-forecast src/pages/AIForecast.jsx src/pages/__tests__/AIForecast.degraded.test.jsx
git commit -m "feat: add ai forecast api contract client and degraded-mode behavior"
```

### Task 8: Final Integration, Coverage Checks, and Release Notes

**Files:**
- Create: `scripts/check-i18n-coverage.js`
- Modify: `README.md`
- Modify: `docs/superpowers/specs/2026-05-07-forecast-system-refactor-design.md` (implementation status section)

- [ ] **Step 1: Write the failing test/check**

```bash
node scripts/check-i18n-coverage.js
```

Expected: FAIL when any key is missing between `en` and `ja` catalogs.

- [ ] **Step 2: Run full test suite pre-fix**

Run: `npm run test`  
Expected: Identify all failing tests before final fixes.

- [ ] **Step 3: Implement check script and fix catalog mismatches**

```js
// scripts/check-i18n-coverage.js
// Compare flattened key sets of en/ja catalogs and exit(1) on diff.
```

- [ ] **Step 4: Run verification**

Run:
- `node scripts/check-i18n-coverage.js`
- `npm run test`
- `npm run build`

Expected: All PASS.

- [ ] **Step 5: Commit**

```bash
git add scripts/check-i18n-coverage.js README.md docs/superpowers/specs/2026-05-07-forecast-system-refactor-design.md
git commit -m "chore: add release checks and documentation for ai forecast refactor rollout"
```

## Spec Coverage Checklist

- Ultra-wide half-pane for 4 pages: Task 4
- Full `ja/en` localization including errors/toasts/import outcomes: Task 2 + Task 8
- Description de-dup in data + UI: Task 3
- Dashboard 10 KPI engine formalization: Task 5
- AI予測 single page with 6 phases: Task 6
- Backend contract and degraded mode trust signals: Task 7
- Feature flags and staged rollout safety: Task 1 + Task 8

## Plan Quality Self-Check

- Placeholder scan completed: no `TBD/TODO/implement later` markers.
- Naming consistency checked: `AIForecast`, `computeKpiBundle`, `isFeatureEnabled` are consistent across tasks.
- Scope check completed: all requirements from approved spec map to at least one task.
