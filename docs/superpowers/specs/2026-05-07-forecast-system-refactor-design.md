# Dynamic Forecast Management System Refactor Design

Date: 2026-05-07  
Scope: Full refactor for layout behavior, complete language localization, product description de-duplication, and dashboard KPI expansion.

## 1. Architecture Overview

This refactor introduces four explicit layers to separate concerns and reduce regression risk during ongoing feature delivery:

1. i18n Domain Layer
- Centralize `ja/en` text for all visible UI strings and runtime messages.
- Cover UI labels, dialogs, errors, toast notifications, and import results.

2. KPI Engine Layer
- Isolate dashboard KPI business logic from rendering.
- Implement 10 core indicators with formal definitions.

3. Layout Policy Layer
- Standardize ultra-wide desktop behavior: for selected pages only, apply half-pane content width at `>=1600px`.

4. Data Normalization Layer
- Prevent duplicated product descriptions at both data ingestion and UI render boundaries.

Affected pages and surfaces:
- Dashboard
- Customer Management
- Product/BOM Management
- Order Management
- Global message paths (error/toast/import summaries)

KPI rule-source fallback model:
1. `Customer+PartNumber`
2. `Customer`
3. `Global default`

The resolver must return both resolved values and `ruleSource` metadata for auditability.

Risk control:
- Use feature flags for staged activation of each layer.

## 2. Components and File-Level Design

### 2.1 i18n Domain Layer

Add `src/i18n/`:
- `catalog/en.json`
- `catalog/ja.json`
- `index.(js|ts)` for `t(key, params)` + fallback logic
- `messageKeys.(js|ts)` to prevent free-form key drift

Refactor all hardcoded strings in targeted pages and global message emitters to i18n keys.

Keep `LanguageContext` for state and switching only; translation lookup belongs to `i18n` layer.

### 2.2 KPI Engine Layer

Add `src/features/dashboard-kpi/`:
- `types.(js|ts)` standard DTOs
- `rules-resolver.(js|ts)` layered rule fallback
- `calculators/` one file per KPI
- `index.(js|ts)` aggregate and emit dashboard-ready view model

`Dashboard.jsx` becomes presentation-first (no embedded heavy KPI formulas).

### 2.3 Layout Policy Layer

Add:
- `src/styles/layout-policy.css`
- `src/components/layout/PageShell.jsx` (or equivalent extension of existing layout container)

Policy:
- Page class: `page--half-on-ultrawide`
- Apply `max-width: 50vw` only when viewport width `>=1600px`

Apply only to:
- Dashboard
- Customer Management
- Product/BOM Management
- Order Management

### 2.4 Data Normalization Layer

Add `src/features/normalization/description.(js|ts)`:
- Unicode normalization
- whitespace collapsing
- duplicate token/segment suppression

Apply in two places:
1. Ingestion/write path (import/update)
2. Pre-render safeguard in UI

### 2.5 Test Structure

Add:
- `src/features/dashboard-kpi/__tests__/...`
- `src/features/normalization/__tests__/description...`
- i18n key coverage checker (missing/extra key detection across `ja/en`)

## 3. Data Flow and Error Handling

### 3.1 KPI Data Flow

Input providers (via AppContext and existing stores):
- forecast data
- order data
- shipment/order lifecycle fields
- customer/product masters
- version snapshots
- BOM/inventory supporting data

Engine pipeline:
1. `normalizeInputs()`
2. `resolveRule(customerId, partNo)`
3. `calcKpi1..10()`
4. `aggregate()`
5. `emitViewModel()` with `confidence`, `ruleSource`, `dataCoverage`

UI consumes view model only.

### 3.2 Formal KPI Definitions

1. Forecast Accuracy
- Weighted MAPE based, reported as `Accuracy = 1 - wMAPE` over selected window.

2. Forecast Bias
- `sum(Forecast - ActualDemand) / sum(ActualDemand)`.

3. 4-Week Forecast Change Rate
- Weighted average of `|F_t - F_t-1| / max(F_t-1, epsilon)` over most recent 4-week updates.

4. Frozen Period Adherence
- `1 - (frozen-period change volume / frozen-period committed volume)`.

5. Forecast Coverage vs LT
- `Forecast volume covering LT window / LT required volume`.

6. Firm Order Coverage
- `Firm order volume / executable near-term demand` in defined execution window.

7. Pull-in / Push-out Rate
- Ratio of rescheduled orders moved earlier vs later, by count or volume (configurable).

8. Cancellation Rate
- `Canceled volume / originally confirmed volume`.

9. Exposure Amount
- `max(0, Forecast - Firm/Executable) * unit cost`.

10. Shortage Risk on Critical Parts
- Composite shortage score from `required - available - inbound`, weighted by criticality and lead-time pressure.

### 3.3 Error Handling

i18n:
- Missing key falls back to English and emits non-blocking warning logs.

KPI:
- Missing inputs produce `N/A` + localized reason and `dataCoverage` metadata.
- One KPI failure must not break page rendering.

Rule resolution:
- Missing specific rule falls back to global default and exposes `ruleSource=global`.

Import/errors/toasts:
- Normalize to error codes -> map via i18n catalogs -> show localized message.

## 4. Testing, Rollout, and Parallel Execution

### 4.1 Testing Strategy

Unit tests:
- 10 KPI calculators (happy path, edge cases, missing-data)
- rule resolver fallback correctness
- description normalization (multi-language + repetition patterns)
- i18n formatter with parameter interpolation

Integration tests:
- Language switch reflects all targeted surfaces (UI/errors/toasts/import results)
- Ultra-wide half-pane applies at `>=1600px` and not below
- KPI cards handle partial data gracefully (`N/A` + reason)

Regression checklist:
- import success/failure messaging
- version load/save flow
- core search/filter behaviors on impacted pages

### 4.2 Rollout Plan

Feature flags:
- `enableNewI18nPipeline`
- `enableKpiEngineV2`
- `enableUltrawideHalfPanePolicy`
- `enableDescriptionNormalizationV2`

Phased release:
1. Dev: all flags on
2. Staging/UAT: validate KPI values and localization completeness
3. Production: enable i18n/normalization/layout first, then KPI V2

Observability:
- KPI computation error rate
- missing i18n key count
- import failure rate by error code

### 4.3 Subagent Parallelization Plan

Parallel ownership model:
1. Agent A: i18n full coverage (UI + errors + toasts + import outcomes)
2. Agent B: KPI Engine V2 (10 KPIs + resolver + tests)
3. Agent C: Layout policy for ultra-wide half-pane
4. Agent D: Description normalization dual-layer implementation
5. Main agent: integration, conflict resolution, regression verification, release gating

## 5. Scope Guardrails

In scope:
- Targeted 4-page layout policy
- Complete `ja/en` localization for targeted interactive surfaces
- Dashboard 10 KPI formalized implementation path
- Description de-dup at ingest and render boundaries

Out of scope:
- New language additions beyond `ja/en`
- Unrelated domain refactors not needed for this migration
- Full design-system rewrite

## 6. Acceptance Criteria

1. On `>=1600px`, the four targeted pages render content constrained to half-pane policy.
2. Language selector (`日本語`/`English`) localizes UI + errors + toasts + import summaries.
3. Product description duplication is prevented in both persisted and displayed flows.
4. Dashboard exposes all 10 KPIs with formal definitions and fallback-safe behavior.
5. Feature flags allow staged rollout and rollback without data loss.

## 7. AI Forecast Page (Single Page, 6-Phase Roadmap)

### 7.1 Navigation and Positioning

- Add a new top-level sidebar item: `AI予測`.
- Route target: `/ai-forecast`.
- Single-page design with six sections (no separate sub-pages).

### 7.2 Product Goal

Build one operational AI page that progresses from forecast visibility to actionable planning support, while staying compatible with existing forecast/order/BOM workflows.

Phase mapping:
1. Phase 1: Forecast Transparency
- Goal: Establish `accuracy`, `bias`, `change rate` as baseline trust metrics.

2. Phase 2: AI Anomaly Alerts
- Goal: Auto-detect high-risk part numbers and customers.

3. Phase 3: AI Material Risk
- Goal: Analyze `shortage`, `excess`, and `exposure` risk.

4. Phase 4: Customer Tiering
- Goal: Build `forecast discipline scoring` for account governance.

5. Phase 5: Planner AI Copilot
- Goal: Provide daily operation recommendations and prioritization.

6. Phase 6: Contract/Rule Integration
- Goal: Link AI recommendations directly to `firm/frozen/NCNR` governance decisions.

### 7.3 Compute and Refresh Model

Confirmed decisions:
- Execution model: backend service-led.
- Refresh model: hybrid.
  - Real-time: core KPI refresh (Phase 1 baseline indicators).
  - Batch: AI risk and recommendation outputs (Phase 2-6).

Default scheduling proposal:
- Batch generation cadence: daily (configurable cron).
- Optional on-demand recompute endpoint for planners/admins.

### 7.4 Frontend Information Architecture

Single page sections (top to bottom):
1. Executive strip
- Global health summary, latest batch timestamp, data coverage and confidence.

2. Phase 1 panel
- Accuracy/Bias/4-week change trend by customer/PN drill-in.

3. Phase 2 panel
- High-risk alerts table (customer, PN, risk type, severity, reason, confidence).

4. Phase 3 panel
- Risk matrix for shortage/excess/exposure with financial impact.

5. Phase 4 panel
- Customer discipline scorecard and tier ranking.

6. Phase 5 panel
- Daily AI copilot recommendations with proposed actions and expected impact.

7. Phase 6 panel
- Rule-linked recommendations mapped to firm/frozen/NCNR decisions and policy status.

Design constraints:
- Must follow global `ja/en` localization rules.
- Must honor ultra-wide layout policy where applicable.
- Must reuse existing table/chart styles to limit visual inconsistency.

### 7.5 Backend Service Contracts (Initial)

Add backend-facing contract layer (exact implementation can be existing API gateway or new service):

1. `GET /api/ai-forecast/summary`
- Returns: global scorecards, last refresh times, confidence/data coverage.

2. `GET /api/ai-forecast/phases/:phaseId`
- Returns: phase-specific payloads (`phaseId` in `1..6`).

3. `GET /api/ai-forecast/alerts`
- Filters: date range, customer, partNo, severity, riskType.

4. `GET /api/ai-forecast/recommendations`
- Returns: ranked daily actions with rationale and expected impact.

5. `POST /api/ai-forecast/recompute`
- Triggers controlled recompute for authorized roles.

Response envelope standard:
- `data`
- `meta` (`asOf`, `coverage`, `confidence`, `modelVersion`)
- `errors` (localized via error code mapping)

### 7.6 Data and Rule Dependencies

Inputs required:
- Forecast versions and revision history
- Sales orders and shipment lifecycle data
- BOM and component criticality
- Inventory and inbound status
- Customer contractual policy fields (`firm`, `frozen`, `NCNR`)

Rule dependencies:
- Reuse existing layered policy resolver where applicable.
- Extend rule schema for AI scoring thresholds, risk severity bands, and recommendation constraints.

### 7.7 Error Handling and Trust Signals

- Show `lastSuccessfulRunAt`, `modelVersion`, and `confidence` on page header.
- If batch output is stale or missing, show localized degraded-mode message and fallback to latest valid snapshot.
- Distinguish data quality issues vs model execution issues in localized error messages.

### 7.8 Testing Additions

Unit tests:
- Phase payload transformers
- alert severity mapping
- recommendation ranking determinism

Integration tests:
- `/ai-forecast` route render and language toggle consistency (`ja/en`)
- real-time KPI refresh + batch output coexistence
- degraded-mode behavior when batch fails

Contract tests:
- API response envelope shape
- required meta fields (`asOf`, `confidence`, `modelVersion`)

### 7.9 Rollout Additions

New feature flags:
- `enableAiForecastPage`
- `enableAiBatchRiskEngine`
- `enableAiCopilotRecommendations`

Rollout order:
1. Enable page shell + Phase 1 indicators
2. Enable Phase 2-3 risk outputs
3. Enable Phase 4 scoring
4. Enable Phase 5 copilot recommendations
5. Enable Phase 6 contract/rule linkage

### 7.10 Acceptance Criteria Additions

1. Sidebar has top-level `AI予測` entry routing to `/ai-forecast`.
2. Single page contains all six phase sections with localized `ja/en` content.
3. Page clearly displays real-time KPI freshness and batch AI output timestamp.
4. Phase 2-3 risk alerts and exposure outputs are queryable and filterable.
5. Phase 5 recommendations include rationale and expected impact fields.
6. Phase 6 output links recommendations to firm/frozen/NCNR policy context.
