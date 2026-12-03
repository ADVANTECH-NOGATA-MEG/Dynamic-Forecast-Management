# RFQ BOM Sync API Stabilization Design

Date: 2026-05-12
Project: Dynamic Forecast management system + RFQ control system
Scope: Fix Forecast BOM Sync failures by introducing stable RFQ API contract and cache-first fallback UX.

## 1. Goal
Eliminate recurring `Sync BOM` failures in Forecast by replacing ambiguous endpoint usage with a formal RFQ API (`/api/health`, `/api/boms`) and enforcing cache-first fallback behavior.

## 2. Confirmed Decisions
1. Integration method: formal RFQ API (not UI route, not manual file import).
2. API host/source: existing RFQ server file `RFQ control system/server/bom-api-server.mjs`.
3. UX on API failure:
   - If local BOM cache exists: treat as success with warning.
   - If no cache exists: show explicit error.

## 3. Problem Summary
Current error:
- `Unable to reach RFQ BOM API (http://127.0.0.1:3000, http://localhost:3000): Failed to fetch ...`

Root mismatch:
- `http://127.0.0.1:5174/#/bom` is a frontend route, not an API endpoint.
- Forecast currently targets unstable API assumptions.

## 4. API Contract (RFQ side)
### 4.1 Endpoints
- `GET /api/health`
  - Response: `{ ok: true, service: "rfq-bom-api", ts: "ISO" }`
- `GET /api/boms`
  - Response: `{ data: BOM[], meta: { total, source, as_of }, error: null }`

### 4.2 Error shape
All API errors return:
- `{ data: null, meta: null, error: "message" }`

### 4.3 Compatibility
- Keep legacy `/boms` route temporarily for backward compatibility.

### 4.4 CORS
- Allow Forecast origin(s) on localhost/127.0.0.1 for cross-port access.

## 5. Forecast Sync State Machine
1. Resolve base URL:
   - `VITE_RFQ_BOM_API_BASE_URL`
   - Default: `http://127.0.0.1:5174/api`
2. `GET /health` with timeout (2-3s)
3. If healthy -> `GET /boms`
4. If BOM data exists -> update state + persist cache + success
5. If BOM API empty:
   - cache exists -> success + warning
   - no cache -> error
6. If API request fails:
   - cache exists -> success + warning
   - no cache -> error

## 6. UX Behavior
### 6.1 Success with API
- Message: `RFQ BOM synced from API (N records).`
- Status source: `api`

### 6.2 Success with cache fallback
- Message: `RFQ API offline, using local BOM cache (N records).`
- Status source: `local-cache`
- Warning is visible but non-blocking.

### 6.3 Hard error
Only when both API and cache unavailable:
- Message: `RFQ API unavailable and no BOM cache found.`
- Status source: `failed`

## 7. Data/Status Fields
Extend BOM sync status model with:
- `source: api | local-cache | api-empty | failed`
- `warning: string`
- `hasLocalCache: boolean`
- `lastSyncAt: ISO string`
- `lastSyncSource: api | local-cache | failed`

## 8. File Boundaries
### 8.1 RFQ project
- Modify: `RFQ control system/server/bom-api-server.mjs`
  - Add `/api/health`
  - Add `/api/boms`
  - Keep `/boms` compatibility

### 8.2 Forecast project
- Modify: `Dynamic Forecast management system/src/context/AppContext.jsx`
  - Switch to `5174/api` default
  - Implement health->boms flow
  - Enforce cache-success fallback
- Modify: `Dynamic Forecast management system/src/pages/ProductManagement.jsx`
  - Improve sync result copy to show source (`API`/`CACHE`)

## 9. Test Scenarios
1. API healthy + returns data -> success, source=`api`
2. API down + cache exists -> success, source=`local-cache`, warning visible
3. API down + no cache -> error
4. API returns empty + cache exists -> success warning
5. API returns empty + no cache -> error
6. Health timeout -> fallback path behaves correctly
7. CORS: Forecast can call `127.0.0.1:5174/api/*`

## 10. Non-Goals
- Full auth/RBAC hardening for local dev API
- Replacing BOM data model
- Building a separate integration microservice

## 11. Acceptance Criteria
- User no longer sees hard failure when cache is available.
- Sync clearly indicates active data source.
- Endpoint usage is deterministic and documented.
- Manual Sync is reliable even when RFQ API is temporarily offline.
