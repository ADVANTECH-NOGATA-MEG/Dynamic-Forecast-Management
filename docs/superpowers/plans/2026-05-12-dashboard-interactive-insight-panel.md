# Dashboard Interactive Insight Panel Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make every dashboard block clickable and show a right-side insight panel with Detail, Analysis Recommendations, and Executable Actions, including optional multi-widget comparison.

**Architecture:** Introduce a controller-driven interaction layer that normalizes widget click context into a unified panel state. Add a rules-first insight engine with optional AI enrichment hook and a comparison tray (max 3 widgets). Keep panel rendering progressive: detail and rules first, then optional async AI section.

**Tech Stack:** React 19, Vite, Vitest, Testing Library, existing `useApp`/`useTranslation` contexts, Recharts.

---

## File Structure

- Modify: `src/pages/Dashboard.jsx`
  - Integrate interactive event normalization and panel shell wiring.
- Create: `src/features/dashboard-insights/insightTypes.js`
  - Shared types/constants for widget context, tabs, severity, actions.
- Create: `src/features/dashboard-insights/insightRules.js`
  - Deterministic rules-first analyzer.
- Create: `src/features/dashboard-insights/insightController.js`
  - Stateful controller helpers for open/close/select/compare and AI trigger policy.
- Create: `src/features/dashboard-insights/InsightPanel.jsx`
  - Right panel UI (3 tabs) + progressive render sections.
- Create: `src/features/dashboard-insights/ComparisonTray.jsx`
  - Add/remove compare targets, max=3 enforcement.
- Create: `src/features/dashboard-insights/__tests__/insightRules.test.js`
  - Unit tests for severity/reasons/actions output.
- Create: `src/features/dashboard-insights/__tests__/insightController.test.js`
  - Unit tests for compare cap and panel transitions.
- Create: `src/pages/__tests__/Dashboard.insight-panel.test.jsx`
  - Component/integration tests for click-to-open, tab content, comparison, fallback behavior.

## Task 1: Define Insight Contracts (Types + Rules)

**Files:**
- Create: `src/features/dashboard-insights/insightTypes.js`
- Create: `src/features/dashboard-insights/insightRules.js`
- Test: `src/features/dashboard-insights/__tests__/insightRules.test.js`

- [ ] **Step 1: Write failing rules tests first**

```js
// src/features/dashboard-insights/__tests__/insightRules.test.js
import { describe, it, expect } from 'vitest';
import { buildRuleInsight } from '../insightRules';

describe('buildRuleInsight', () => {
  it('returns high severity for low coverage widget', () => {
    const result = buildRuleInsight({
      widgetType: 'coverage',
      snapshot: { forecastCoverage: 22, globalForecast: 10000, globalOrders: 2200 }
    });

    expect(result.severity).toBe('high');
    expect(result.reasons.length).toBeGreaterThan(0);
    expect(result.suggestedActions.length).toBeGreaterThan(0);
    expect(result.confidence).toBeGreaterThanOrEqual(0);
  });

  it('returns medium severity for concentration risk', () => {
    const result = buildRuleInsight({
      widgetType: 'ranking',
      snapshot: { top5Share: 61 }
    });

    expect(result.severity).toBe('medium');
    expect(result.reasons.some(r => r.includes('Top 5'))).toBe(true);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run test -- src/features/dashboard-insights/__tests__/insightRules.test.js`
Expected: FAIL with module-not-found/export-not-found for `buildRuleInsight`.

- [ ] **Step 3: Implement minimal contracts and rules engine**

```js
// src/features/dashboard-insights/insightTypes.js
export const INSIGHT_TABS = {
  DETAIL: 'detail',
  ANALYSIS: 'analysis',
  ACTIONS: 'actions'
};

export const SEVERITY = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high'
};

// src/features/dashboard-insights/insightRules.js
import { SEVERITY } from './insightTypes';

export function buildRuleInsight(context) {
  const { widgetType, snapshot = {} } = context || {};
  const reasons = [];
  const suggestedActions = [];
  let severity = SEVERITY.LOW;

  if (widgetType === 'coverage') {
    const coverage = Number(snapshot.forecastCoverage || 0);
    if (coverage < 30) {
      severity = SEVERITY.HIGH;
      reasons.push(`Coverage is critically low at ${coverage}%.`);
      suggestedActions.push('Prioritize order confirmation for top-gap months.');
    }
  }

  if (widgetType === 'ranking') {
    const top5Share = Number(snapshot.top5Share || 0);
    if (top5Share > 50) {
      severity = SEVERITY.MEDIUM;
      reasons.push(`Top 5 customer share is ${top5Share}%, concentration risk is elevated.`);
      suggestedActions.push('Diversify demand by expanding medium-tier accounts.');
    }
  }

  return {
    severity,
    reasons,
    impact: reasons.length ? 'Potential planning and fulfillment imbalance.' : 'Stable baseline.',
    suggestedActions,
    confidence: reasons.length ? 0.9 : 0.6
  };
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm run test -- src/features/dashboard-insights/__tests__/insightRules.test.js`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/features/dashboard-insights/insightTypes.js src/features/dashboard-insights/insightRules.js src/features/dashboard-insights/__tests__/insightRules.test.js
git commit -m "feat: add rules-first insight contracts and analyzer"
```

## Task 2: Add Panel State Controller + Comparison Policy

**Files:**
- Create: `src/features/dashboard-insights/insightController.js`
- Test: `src/features/dashboard-insights/__tests__/insightController.test.js`

- [ ] **Step 1: Write failing controller tests**

```js
// src/features/dashboard-insights/__tests__/insightController.test.js
import { describe, it, expect } from 'vitest';
import { addCompareTarget, createInitialInsightState, openInsightPanel } from '../insightController';

describe('insightController', () => {
  it('opens panel with selected widget context', () => {
    const state = createInitialInsightState();
    const next = openInsightPanel(state, { widgetId: 'coverage', widgetType: 'coverage' });

    expect(next.isOpen).toBe(true);
    expect(next.activeContext.widgetId).toBe('coverage');
  });

  it('caps compare targets to 3', () => {
    let state = createInitialInsightState();
    state = addCompareTarget(state, { widgetId: 'a' });
    state = addCompareTarget(state, { widgetId: 'b' });
    state = addCompareTarget(state, { widgetId: 'c' });
    state = addCompareTarget(state, { widgetId: 'd' });

    expect(state.compareTargets).toHaveLength(3);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run test -- src/features/dashboard-insights/__tests__/insightController.test.js`
Expected: FAIL with missing exports.

- [ ] **Step 3: Implement controller helpers**

```js
// src/features/dashboard-insights/insightController.js
import { INSIGHT_TABS } from './insightTypes';

export function createInitialInsightState() {
  return {
    isOpen: false,
    activeTab: INSIGHT_TABS.DETAIL,
    activeContext: null,
    compareTargets: []
  };
}

export function openInsightPanel(prev, context) {
  return {
    ...prev,
    isOpen: true,
    activeContext: context,
    activeTab: INSIGHT_TABS.DETAIL
  };
}

export function addCompareTarget(prev, context) {
  const exists = prev.compareTargets.some(x => x.widgetId === context.widgetId);
  if (exists) return prev;
  if (prev.compareTargets.length >= 3) return prev;
  return { ...prev, compareTargets: [...prev.compareTargets, context] };
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm run test -- src/features/dashboard-insights/__tests__/insightController.test.js`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/features/dashboard-insights/insightController.js src/features/dashboard-insights/__tests__/insightController.test.js
git commit -m "feat: add insight panel state controller and comparison cap"
```

## Task 3: Build Reusable Insight Panel + Comparison Tray

**Files:**
- Create: `src/features/dashboard-insights/InsightPanel.jsx`
- Create: `src/features/dashboard-insights/ComparisonTray.jsx`
- Test: `src/pages/__tests__/Dashboard.insight-panel.test.jsx`

- [ ] **Step 1: Write failing component test for panel tabs**

```jsx
// src/pages/__tests__/Dashboard.insight-panel.test.jsx
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import InsightPanel from '../../features/dashboard-insights/InsightPanel';

describe('InsightPanel', () => {
  it('renders three tabs: Detail, Analysis Recommendations, Executable Actions', () => {
    render(
      <InsightPanel
        isOpen
        context={{ widgetId: 'coverage', widgetType: 'coverage' }}
        ruleInsight={{ severity: 'high', reasons: ['x'], impact: 'y', suggestedActions: ['z'], confidence: 0.9 }}
        onClose={() => {}}
      />
    );

    expect(screen.getByRole('tab', { name: /Detail/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Analysis Recommendations/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Executable Actions/i })).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run test -- src/pages/__tests__/Dashboard.insight-panel.test.jsx`
Expected: FAIL with missing `InsightPanel` module.

- [ ] **Step 3: Implement panel and tray components minimally**

```jsx
// src/features/dashboard-insights/InsightPanel.jsx
import React, { useState } from 'react';
import { INSIGHT_TABS } from './insightTypes';

export default function InsightPanel({ isOpen, context, ruleInsight, aiInsight, onClose, onAddCompare, onNavigateAction }) {
  const [activeTab, setActiveTab] = useState(INSIGHT_TABS.DETAIL);
  if (!isOpen || !context) return null;

  return (
    <aside role="dialog" aria-label="Insight Panel">
      <button onClick={onClose}>Close</button>
      <button role="tab" onClick={() => setActiveTab(INSIGHT_TABS.DETAIL)}>Detail</button>
      <button role="tab" onClick={() => setActiveTab(INSIGHT_TABS.ANALYSIS)}>Analysis Recommendations</button>
      <button role="tab" onClick={() => setActiveTab(INSIGHT_TABS.ACTIONS)}>Executable Actions</button>

      {activeTab === INSIGHT_TABS.DETAIL && <section><h3>{context.widgetId}</h3></section>}
      {activeTab === INSIGHT_TABS.ANALYSIS && (
        <section>
          <p>{ruleInsight?.impact}</p>
          {aiInsight?.summary ? <p>{aiInsight.summary}</p> : <p>AI supplemental insight unavailable.</p>}
        </section>
      )}
      {activeTab === INSIGHT_TABS.ACTIONS && (
        <section>
          <button onClick={() => onAddCompare?.(context)}>Add to Comparison</button>
          <button onClick={() => onNavigateAction?.('filter')}>Apply Context Filter</button>
        </section>
      )}
    </aside>
  );
}
```

```jsx
// src/features/dashboard-insights/ComparisonTray.jsx
import React from 'react';

export default function ComparisonTray({ targets, onRemove }) {
  return (
    <div>
      <h4>Comparison Tray</h4>
      {targets.map(t => (
        <button key={t.widgetId} onClick={() => onRemove?.(t.widgetId)}>{t.widgetId}</button>
      ))}
    </div>
  );
}
```

- [ ] **Step 4: Run panel test**

Run: `npm run test -- src/pages/__tests__/Dashboard.insight-panel.test.jsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/features/dashboard-insights/InsightPanel.jsx src/features/dashboard-insights/ComparisonTray.jsx src/pages/__tests__/Dashboard.insight-panel.test.jsx
git commit -m "feat: add insight panel and comparison tray UI shells"
```

## Task 4: Integrate Dashboard Click Targets and Progressive Insight Rendering

**Files:**
- Modify: `src/pages/Dashboard.jsx`
- Modify: `src/pages/__tests__/Dashboard.insight-panel.test.jsx`

- [ ] **Step 1: Add failing integration test for widget click**

```jsx
it('opens insight panel when clicking a dashboard stat card', async () => {
  render(<Dashboard />);
  const statCard = await screen.findByText(/Global Gross Forecast/i);
  statCard.click();
  expect(await screen.findByRole('dialog', { name: /Insight Panel/i })).toBeInTheDocument();
});
```

- [ ] **Step 2: Run focused test to verify fail**

Run: `npm run test -- src/pages/__tests__/Dashboard.insight-panel.test.jsx -t "opens insight panel"`
Expected: FAIL (no dialog found).

- [ ] **Step 3: Implement Dashboard wiring (open mode + context + rule insight)**

```jsx
// in src/pages/Dashboard.jsx
import InsightPanel from '../features/dashboard-insights/InsightPanel';
import ComparisonTray from '../features/dashboard-insights/ComparisonTray';
import { buildRuleInsight } from '../features/dashboard-insights/insightRules';
import { createInitialInsightState, openInsightPanel, addCompareTarget } from '../features/dashboard-insights/insightController';

const [insightState, setInsightState] = useState(createInitialInsightState());
const [panelOpenMode, setPanelOpenMode] = useState('click');
const [ruleInsight, setRuleInsight] = useState(null);

const openFromWidget = (context) => {
  const next = openInsightPanel(insightState, context);
  setInsightState(next);
  setRuleInsight(buildRuleInsight(context));
};

// attach to every stat/chart container:
// onClick={() => panelOpenMode === 'click' ? openFromWidget({...}) : null}

<InsightPanel
  isOpen={insightState.isOpen}
  context={insightState.activeContext}
  ruleInsight={ruleInsight}
  aiInsight={null}
  onClose={() => setInsightState({ ...insightState, isOpen: false })}
  onAddCompare={(ctx) => setInsightState(prev => addCompareTarget(prev, ctx))}
/>
<ComparisonTray targets={insightState.compareTargets} />
```

- [ ] **Step 4: Re-run integration tests**

Run: `npm run test -- src/pages/__tests__/Dashboard.insight-panel.test.jsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/pages/Dashboard.jsx src/pages/__tests__/Dashboard.insight-panel.test.jsx
git commit -m "feat: wire dashboard widgets to unified insight panel"
```

## Task 5: Add AI Supplemental Hook and Failure Fallbacks

**Files:**
- Modify: `src/features/dashboard-insights/insightController.js`
- Modify: `src/features/dashboard-insights/InsightPanel.jsx`
- Modify: `src/pages/__tests__/Dashboard.insight-panel.test.jsx`

- [ ] **Step 1: Add failing test for AI fallback message**

```jsx
it('shows AI unavailable fallback when ai insight fails', () => {
  render(
    <InsightPanel
      isOpen
      context={{ widgetId: 'coverage', widgetType: 'coverage' }}
      ruleInsight={{ severity: 'high', reasons: ['x'], impact: 'y', suggestedActions: ['z'], confidence: 0.4 }}
      aiInsight={{ error: 'timeout' }}
      onClose={() => {}}
    />
  );

  expect(screen.getByText(/AI supplemental insight unavailable/i)).toBeInTheDocument();
});
```

- [ ] **Step 2: Run test to verify fail**

Run: `npm run test -- src/pages/__tests__/Dashboard.insight-panel.test.jsx -t "AI unavailable fallback"`
Expected: FAIL if fallback branch is missing.

- [ ] **Step 3: Implement AI trigger policy and fallback branch**

```js
// src/features/dashboard-insights/insightController.js
export function shouldTriggerAi({ manualDeepAnalysis, confidence, compareCount }) {
  if (manualDeepAnalysis) return true;
  if (compareCount > 1) return true;
  return Number(confidence || 0) < 0.7;
}
```

```jsx
// InsightPanel.jsx analysis tab branch
{aiInsight?.summary ? (
  <p>{aiInsight.summary}</p>
) : (
  <p>AI supplemental insight unavailable.</p>
)}
```

- [ ] **Step 4: Run dashboard + insight test suite and build check**

Run: `npm run test -- src/pages/__tests__/Dashboard.insight-panel.test.jsx src/features/dashboard-insights/__tests__/insightRules.test.js src/features/dashboard-insights/__tests__/insightController.test.js`
Expected: PASS.

Run: `npm run build`
Expected: successful Vite production build.

- [ ] **Step 5: Commit**

```bash
git add src/features/dashboard-insights/insightController.js src/features/dashboard-insights/InsightPanel.jsx src/pages/__tests__/Dashboard.insight-panel.test.jsx
git commit -m "feat: add ai trigger policy and non-blocking insight fallback"
```

## Task 6: Docs and Release Notes

**Files:**
- Modify: `README.md` (or existing dashboard feature doc)
- Create: `docs/dashboard-insight-panel.md`

- [ ] **Step 1: Write failing docs check (optional lint if available)**

```bash
# If markdown lint is configured, run it; otherwise skip this step.
```

- [ ] **Step 2: Document usage and behavior**

```md
# Dashboard Insight Panel

- Click any dashboard widget to open right-side insight panel.
- Tabs: Detail / Analysis Recommendations / Executable Actions.
- Comparison: Add up to 3 widgets for combined analysis.
- AI supplement triggers on deep analysis, low confidence, or compare mode.
- Rules-first output is always available even if AI fails.
```

- [ ] **Step 3: Run full regression checks**

Run: `npm run test`
Expected: PASS.

Run: `npm run build`
Expected: PASS.

- [ ] **Step 4: Commit**

```bash
git add README.md docs/dashboard-insight-panel.md
git commit -m "docs: add dashboard insight panel usage and behavior"
```

---

## Self-Review Checklist (Completed)

- Spec coverage: all confirmed requirements mapped (all widgets clickable, 3-tab panel, hybrid analysis, configurable open mode, comparison mode max 3, fallback handling, testing).
- Placeholder scan: no TBD/TODO placeholders in implementation steps.
- Type consistency: `widgetType/widgetId/snapshot`, `buildRuleInsight`, `InsightPanel`, `compareTargets`, `shouldTriggerAi` are consistently named across tasks.

