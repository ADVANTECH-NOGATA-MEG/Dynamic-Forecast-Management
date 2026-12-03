# Dashboard Interactive Insight Panel Design

Date: 2026-05-12  
Project: Dynamic Forecast management system  
Scope: Dashboard UX + analysis behavior (no implementation in this spec)

## 1. Goal
Enable users to click any dashboard item and open a right-side panel that provides:
- Detail data
- Analysis recommendations
- Executable actions

This should support both single-widget analysis and optional multi-widget comparison.

## 2. Confirmed Product Decisions
1. Click scope: all dashboard blocks are clickable.
2. Panel content: detail + analysis recommendations + executable actions.
3. Analysis model: hybrid (rules first, AI supplemental on demand).
4. Open behavior: configurable mode.
   - Default: click-to-open
   - Optional: button-to-open (to reduce accidental opens)
5. Comparison mode:
   - Default single-widget view
   - Optional “Add to Comparison” for combined analysis

## 3. UX and Information Architecture
### 3.1 Trigger Surface
All dashboard widgets become standardized interactive targets, including KPI cards, charts, regional distributions, rankings, trend blocks, and summary modules.

### 3.2 Right-Side Panel Structure
The panel is a slide-over on the right with 3 tabs:
- Detail
- Analysis Recommendations
- Executable Actions

Panel behavior:
- Opens from selected widget context
- Remains non-blocking for dashboard (except overlay click-to-close behavior)
- Supports close by: close button, overlay click, and Escape key

### 3.3 Comparison Workflow
- User can add current widget to a comparison tray
- Max compare targets: 3
- Comparison output includes:
  - Shared risks
  - Divergent trends
  - Prioritized next actions

If incompatible dimensions are selected, the UI shows clear incompatibility reasons and how to fix them.

## 4. System Design (Recommended: Event Hub Pattern)
### 4.1 Approach Chosen
Use an event-hub controller to normalize interactions from all widget types.

Rationale:
- Cleaner scaling than per-widget custom panel logic
- Better long-term maintainability for analysis and comparison features
- Easier to test with predictable event contracts

### 4.2 Core Modules
- `DashboardInteractiveLayer`
  - Registers clickable widgets
  - Emits normalized insight-open events
- `DashboardInsightController`
  - Single source of truth for panel state, selected widget, comparison set
- `InsightPanel`
  - Renders tabs and content states
- `InsightEngine`
  - Coordinates rules and optional AI
  - Submodules:
    - `RuleAnalyzer`
    - `AIAnalyzer`
- `ComparisonTray`
  - Add/remove compare candidates, enforce max size

## 5. Data Contract and Flow
### 5.1 Insight Open Event
Standard payload shape:
- `widgetType`
- `widgetId`
- `filters` (active dashboard filters/time range)
- `snapshot` (minimal data needed for deterministic analysis)
- `timestamp`

### 5.2 Flow
1. User clicks widget.
2. `DashboardInteractiveLayer` emits open event.
3. Controller opens panel and calls `InsightEngine`.
4. `RuleAnalyzer` returns immediate result.
5. Panel renders detail + rule-based recommendations.
6. If AI criteria met (manual deep analysis, low confidence, or comparison mode), `AIAnalyzer` runs asynchronously.
7. Panel updates AI section when result arrives.

## 6. Hybrid Analysis Strategy
### 6.1 Rules-First Layer
Each widget type gets explicit thresholds and heuristics (examples):
- Coverage below threshold
- Forecast-order gap expansion
- Customer concentration risk increase
- Sudden trend volatility spike

Rule output format:
- `severity`
- `reason`
- `impact`
- `suggestedActions`
- `confidence`

### 6.2 AI Supplemental Layer
AI is supplemental, not blocking.

Trigger criteria:
- User clicks “Deep Analysis”
- Rule confidence below threshold
- Comparison mode is active

AI output format:
- Concise insight summary
- Potential root causes
- Top 3 next-best actions

Fallback:
- On AI failure/timeout, preserve rule recommendations and show explicit AI-unavailable notice.

## 7. Executable Actions
Action tab initially supports safe and existing operations:
- Navigate to relevant page/module
- Apply contextual filters
- Prefill scoped query views

Future-compatible action hooks (out of current implementation scope):
- Create task/ticket
- Trigger workflow notifications
- Save recommendation as follow-up item

## 8. Error Handling and Resilience
- No data for selection: show empty-state guidance.
- Rule calculation error: show low-confidence generic fallback and log diagnostics.
- AI timeout/error: non-blocking warning, keep rules visible.
- Comparison incompatibility: explain mismatch and provide suggested compatible pairings.

## 9. Performance and Caching
- Rules must be local and fast (near-instant response).
- AI calls are asynchronous and cached by:
  - widget identity
  - filter/time context
  - comparison set signature
- UI follows progressive rendering:
  - immediate deterministic content first
  - enrichment later

## 10. Testing Strategy
### 10.1 Unit
- Rule thresholds and severity classification
- Comparison aggregation behavior
- Controller state transitions

### 10.2 Component
- Click any widget opens panel
- Tab switching and content rendering
- Add/remove comparison items and max-limit behavior

### 10.3 Integration
- Click -> rules -> optional AI -> action execution
- Error paths for rule/AI failures

### 10.4 Regression Focus
- Dashboard render stability
- Existing chart behavior unaffected
- No blocking impact on current load paths

## 11. Non-Goals (for this cycle)
- Replacing all dashboard data pipelines
- Introducing mandatory AI dependency
- Building backend orchestration for advanced task automation

## 12. Rollout Plan (High-Level)
1. Add interaction abstraction and panel shell
2. Connect rules-first analysis for all existing widget categories
3. Add comparison tray and combined rule analysis
4. Integrate optional AI supplemental layer
5. Add executable actions based on existing navigation/filter APIs
6. Test and harden failure modes

## 13. Success Criteria
- User can click any dashboard block and consistently see right-panel details.
- Rule-based recommendations appear reliably with clear rationale.
- AI supplements are available on demand without blocking baseline analysis.
- Users can compare selected blocks and receive useful combined guidance.
- Action tab provides at least navigation and contextual filter execution.
