# RFQ + Forecast BOM Integration and Internal Test Plan

Date: 2026-05-07

## 1. Current-State Findings

The two systems already use nearly the same BOM shape, but they do not share a reliable local source.

RFQ Control System BOM record:
- Table/source: `boms`
- Header fields:
  - `id`
  - `name`
  - `top_part_no`
  - `description`
  - `version`
  - `status`
  - `change_log`
  - `saved_by`
- Items field:
  - `items`
  - Stored as an array or JSON-like object payload

Dynamic Forecast Management System BOM record:
- Runtime field: `rfqBomList`
- Header fields:
  - `id`
  - `name`
  - `topPartNo`
  - `description`
  - `version`
  - `changeLog`
  - `savedBy`
- Items field:
  - `items`
  - Expected as an array of BOM components

Mapping status:
- `top_part_no` -> `topPartNo`
- `change_log` -> `changeLog`
- `saved_by` -> `savedBy`
- `items` -> `items`

Conclusion:
- The BOM schema is already compatible enough for integration.
- The current failure is not caused by field mismatch.
- The current failure is caused by data-source strategy: Forecast runs in local mode and has no reliable local BOM master.

## 2. Root Cause of Empty BOM Data

Immediate root cause:
- Forecast is running with local-only business data mode.
- If no local BOM cache exists, Forecast tries to recover from the RFQ shared source.
- If that shared source is unavailable, BOM data remains empty.

Secondary issue:
- RFQ still depends on a network Supabase data source for BOM master data.
- That means the two systems are not yet truly locally integrated.

## 3. Integration Principle

Single-source rule:
- RFQ Control System is the BOM master editor.
- Dynamic Forecast Management System is BOM consumer/read-only.
- Forecast must never own a separate formal BOM truth set.

Shared local architecture target:
- BOM master data must live in one internal source, not per-browser local storage.
- Both systems must read the same shared local record set.
- Forecast may cache BOMs locally for performance, but cache is not the source of truth.

## 4. Internal Test Environment Before Migration

Goal:
- Validate shared BOM behavior internally before full migration of all business data.

Environment components:
- One internal BOM store
- One internal API layer
- RFQ connected in write mode
- Forecast connected in read mode
- Separate test dataset from production data

Recommended internal test stack:
- Internal API: Node.js
- Internal DB: PostgreSQL
- Deployment target: office LAN server, NAS Docker, or internal VM

Why this is the best test step:
- Supports multiple users
- Keeps data off public cloud
- Lets BOM integration be verified first
- Allows later extension to forecast, orders, versions, and AI data

## 5. BOM Integration Scope

Phase 1 scope:
- Shared BOM header
- Shared BOM items
- Shared BOM version metadata
- Shared BOM status
- Shared BOM audit fields

Forecast reads:
- BOM list
- BOM details
- BOM component quantities
- BOM termination status or usage status

RFQ writes:
- Create BOM
- Update BOM
- Delete BOM
- Version BOM
- Import/export BOM

## 6. Internal Test Scenarios

Core validation scenarios:
1. RFQ creates a new BOM and Forecast can read it.
2. RFQ edits BOM quantity or component and Forecast reflects the change.
3. RFQ versions a BOM and Forecast reads the correct latest version.
4. Forecast uses the shared BOM for Material Prep explosion.
5. Forecast handles missing BOMs without clearing existing cached BOMs.
6. Multiple users can read the same BOM list consistently.
7. Audit trail records who changed BOM data.

Failure scenarios:
1. Shared source unavailable
2. Forecast local cache exists but shared source is offline
3. RFQ edits invalid BOM item payload
4. Forecast reads partial or stale BOM payload

Expected behavior:
- Existing local cache should remain visible if source goes offline.
- UI should show source/warning status rather than silently dropping to zero data.

## 7. Migration Order

Recommended order:
1. BOM
2. Products
3. Customers
4. Forecast versions and monthly/weekly forecast
5. Orders
6. Inventory and ADV mappings
7. AI forecast features

Reason:
- BOM is the shared dependency for RFQ and Forecast.
- Testing BOM integration first reduces cross-system risk early.

## 8. Immediate Implementation Actions

Already completed in Forecast:
- BOM empty state no longer silently clears into an unexplained state.
- BOM source status is exposed to UI.
- Warning text is shown when local cache is missing or remote recovery fails.

Next recommended implementation:
1. Add explicit BOM export from RFQ in a shared local format.
2. Add explicit BOM import/sync endpoint or local bridge for Forecast.
3. Replace Supabase dependency in RFQ BOMService with internal API.
4. Replace Forecast BOM recovery with internal API or shared local source.

## 9. Acceptance Criteria

This integration phase is complete when:
1. RFQ and Forecast read the same BOM dataset from one internal source.
2. Forecast no longer depends on public Supabase for BOM recovery.
3. BOM data remains available to internal users when public internet is unavailable.
4. Internal testers can verify create/update/read/version workflows across both systems.
5. Shared BOM source behavior is visible in UI and audit logs.
