# RFQ BOM Sync API Stabilization Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make Forecast `Sync BOM` reliably fetch RFQ BOM data via a formal API and fall back to local cache without hard failure when cache exists.

**Architecture:** Expose stable RFQ endpoints (`/api/health`, `/api/boms`) in RFQ server, then update Forecast sync flow to health-check + fetch BOM with deterministic fallback states. Preserve legacy route compatibility while making Forecast default to `http://127.0.0.1:5174/api`.

**Tech Stack:** Node HTTP server (RFQ), React context/service logic (Forecast), Vitest, Vite.

---

## File Structure

- Modify: `/Users/minorumba/Documents/Antigravity/RFQ control system/server/bom-api-server.mjs`
- Modify: `/Users/minorumba/Documents/Antigravity/Dynamic Forecast management system/src/context/AppContext.jsx`
- Modify: `/Users/minorumba/Documents/Antigravity/Dynamic Forecast management system/src/pages/ProductManagement.jsx`
- Create: `/Users/minorumba/Documents/Antigravity/Dynamic Forecast management system/src/context/__tests__/bomSync.test.jsx`

## Task 1: RFQ API Contract Endpoints

**Files:**
- Modify: `RFQ control system/server/bom-api-server.mjs`

- [ ] **Step 1: Add failing API smoke checks (manual command expectations)**

Run:
```bash
curl -i http://127.0.0.1:5174/api/health
curl -i http://127.0.0.1:5174/api/boms
```
Expected now: non-200 or missing route.

- [ ] **Step 2: Implement `/api/health` and `/api/boms` with unified error shape**

Add handlers that return:
- health: `{ ok: true, service: "rfq-bom-api", ts }`
- boms: `{ data, meta, error: null }`
- errors: `{ data: null, meta: null, error: "..." }`

Keep existing `/boms` route intact.

- [ ] **Step 3: Run endpoint verification**

Run:
```bash
curl -s http://127.0.0.1:5174/api/health
curl -s http://127.0.0.1:5174/api/boms
```
Expected: valid JSON with expected keys.

- [ ] **Step 4: Commit**

```bash
git -C "/Users/minorumba/Documents/Antigravity/RFQ control system" add server/bom-api-server.mjs
git -C "/Users/minorumba/Documents/Antigravity/RFQ control system" commit -m "feat: add /api health and boms endpoints for forecast sync"
```

## Task 2: Forecast Sync Flow to 5174 API + Health Gate

**Files:**
- Modify: `Dynamic Forecast management system/src/context/AppContext.jsx`

- [ ] **Step 1: Write failing test for API->cache fallback behavior**

Create test skeleton validating:
- API unreachable + cache present => `ok: true`, source `local-cache`
- API unreachable + no cache => `ok: false`

- [ ] **Step 2: Run test to verify fail**

Run:
```bash
npm run test -- src/context/__tests__/bomSync.test.jsx
```
Expected: FAIL before implementation.

- [ ] **Step 3: Implement sync state machine**

Implement:
- default base: `http://127.0.0.1:5174/api`
- `GET /health` timeout 2-3s
- `GET /boms` only if healthy
- API fail + cache exists => success warning
- API fail + no cache => error
- maintain `lastSyncAt`, `lastSyncSource`

- [ ] **Step 4: Re-run focused tests**

Run:
```bash
npm run test -- src/context/__tests__/bomSync.test.jsx
```
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/context/AppContext.jsx src/context/__tests__/bomSync.test.jsx
git commit -m "fix: stabilize BOM sync with health-check and cache-first fallback"
```

## Task 3: ProductManagement UX Messaging

**Files:**
- Modify: `Dynamic Forecast management system/src/pages/ProductManagement.jsx`

- [ ] **Step 1: Add failing UI assertion (optional if no component test exists)**

Define expected copy logic:
- source `api` -> success from API
- source `local-cache` -> success from cache with warning-style message
- source `failed` -> explicit hard error

- [ ] **Step 2: Implement source-aware alert copy**

Update `handleManualRefresh()` to map result source to user-facing message without technical stack trace noise.

- [ ] **Step 3: Validate manually**

Run app and test:
- API running: click Sync BOM
- API stopped + cache present: click Sync BOM
Expected: second case should not show hard error dialog.

- [ ] **Step 4: Commit**

```bash
git add src/pages/ProductManagement.jsx
git commit -m "ux: improve sync bom source-aware messaging"
```

## Task 4: Regression Verification

**Files:**
- Modify (if needed from fixes): same as above

- [ ] **Step 1: Run Forecast tests**

```bash
cd "/Users/minorumba/Documents/Antigravity/Dynamic Forecast management system"
npm run test:run
```
Expected: PASS.

- [ ] **Step 2: Run Forecast build**

```bash
npm run build
```
Expected: PASS.

- [ ] **Step 3: Run RFQ server quick check**

```bash
cd "/Users/minorumba/Documents/Antigravity/RFQ control system"
node server/bom-api-server.mjs
# in another shell:
curl -s http://127.0.0.1:5174/api/health
curl -s http://127.0.0.1:5174/api/boms
```
Expected: valid JSON responses.

- [ ] **Step 4: Commit verification notes**

```bash
git add -A
git commit -m "test: verify rfq bom sync stabilization end-to-end"
```

---

## Self-Review Checklist (Completed)

- Spec coverage: API contract, endpoint target correction, fallback UX, status messaging, and verification are all mapped.
- Placeholder scan: no TBD/TODO markers.
- Consistency: endpoint path `/api/boms`, source labels (`api`, `local-cache`, `failed`), and fallback policy are consistent.
