# Internal BOM API Contract

Date: 2026-05-07

## Purpose

This contract defines the shared internal BOM API for:
- RFQ Control System as BOM write owner
- Dynamic Forecast Management System as BOM read consumer

The API is designed for:
- internal network deployment
- multi-user shared access
- no public cloud dependency
- compatibility with current RFQ and Forecast BOM shapes

## Base URL

Example:
- `http://intranet-app:3000`

All endpoints below are relative to that base URL.

## Data Model

### BOM Header

```json
{
  "id": "BOM-20260507-001",
  "name": "ADV Main Assembly",
  "top_part_no": "ADV-10001",
  "description": "Main assembly for customer model",
  "version": "V3",
  "status": "Active",
  "change_log": [
    "Created on 2026-05-01",
    "Updated resistor quantity on 2026-05-07"
  ],
  "saved_by": "planner_a",
  "updated_at": "2026-05-07T09:30:00Z"
}
```

### BOM Item

```json
{
  "id": "item-001",
  "level": 1,
  "partNo": "R-100K-0603",
  "mpn": "RC0603FR-07100KL",
  "description": "Resistor 100K 0603",
  "qty": 2,
  "unit": "pcs",
  "remark": "",
  "altGroup": null
}
```

### Full BOM Payload

```json
{
  "id": "BOM-20260507-001",
  "name": "ADV Main Assembly",
  "top_part_no": "ADV-10001",
  "description": "Main assembly for customer model",
  "version": "V3",
  "status": "Active",
  "items": [
    {
      "id": "item-001",
      "level": 1,
      "partNo": "R-100K-0603",
      "mpn": "RC0603FR-07100KL",
      "description": "Resistor 100K 0603",
      "qty": 2,
      "unit": "pcs",
      "remark": "",
      "altGroup": null
    }
  ],
  "change_log": [
    "Created on 2026-05-01",
    "Updated resistor quantity on 2026-05-07"
  ],
  "saved_by": "planner_a",
  "updated_at": "2026-05-07T09:30:00Z"
}
```

## Response Envelope

Read endpoints should return:

```json
{
  "data": {},
  "meta": {
    "source": "internal-postgres",
    "as_of": "2026-05-07T09:30:00Z"
  },
  "error": null
}
```

List endpoints may return `data` as an array.

Count endpoint may return:

```json
{
  "count": 128
}
```

## Read Endpoints

### `GET /boms`

Purpose:
- Return full BOM list for RFQ library and Forecast read sync

Query params:
- `keyword`
- `status`
- `topPartNo`
- `updatedAfter`

Response:

```json
{
  "data": [
    {
      "id": "BOM-20260507-001",
      "name": "ADV Main Assembly",
      "top_part_no": "ADV-10001",
      "description": "Main assembly for customer model",
      "version": "V3",
      "status": "Active",
      "items": [],
      "change_log": [],
      "saved_by": "planner_a",
      "updated_at": "2026-05-07T09:30:00Z"
    }
  ],
  "meta": {
    "total": 1,
    "source": "internal-postgres",
    "as_of": "2026-05-07T09:30:00Z"
  },
  "error": null
}
```

### `GET /boms/count`

Response:

```json
{
  "count": 128
}
```

### `GET /boms/:id`

Purpose:
- Return one BOM with full item structure

Response:

```json
{
  "data": {
    "id": "BOM-20260507-001",
    "name": "ADV Main Assembly",
    "top_part_no": "ADV-10001",
    "description": "Main assembly for customer model",
    "version": "V3",
    "status": "Active",
    "items": [],
    "change_log": [],
    "saved_by": "planner_a",
    "updated_at": "2026-05-07T09:30:00Z"
  },
  "meta": {
    "source": "internal-postgres",
    "as_of": "2026-05-07T09:30:00Z"
  },
  "error": null
}
```

## Write Endpoints

### `POST /boms`

Purpose:
- Create or update a BOM

Request body:

```json
{
  "id": "BOM-20260507-001",
  "name": "ADV Main Assembly",
  "top_part_no": "ADV-10001",
  "description": "Main assembly for customer model",
  "version": "V3",
  "status": "Active",
  "items": [],
  "change_log": [],
  "saved_by": "planner_a"
}
```

Response:

```json
{
  "data": {
    "id": "BOM-20260507-001",
    "name": "ADV Main Assembly",
    "top_part_no": "ADV-10001",
    "description": "Main assembly for customer model",
    "version": "V3",
    "status": "Active",
    "items": [],
    "change_log": [],
    "saved_by": "planner_a",
    "updated_at": "2026-05-07T09:30:00Z"
  },
  "meta": {
    "saved": true
  },
  "error": null
}
```

### `DELETE /boms/:id`

Purpose:
- Delete a single BOM

Response:

```json
{
  "data": null,
  "meta": {
    "deleted": true
  },
  "error": null
}
```

### `POST /boms/batch-delete`

Request:

```json
{
  "ids": [
    "BOM-20260507-001",
    "BOM-20260507-002"
  ]
}
```

Response:

```json
{
  "data": null,
  "meta": {
    "deletedCount": 2
  },
  "error": null
}
```

## Validation Rules

Required BOM fields:
- `id`
- `top_part_no`
- `items`

Required BOM item fields:
- `partNo`
- `qty`

Business rules:
- `qty` must be greater than `0`
- `top_part_no` must be unique per active BOM version
- `items` must be an array in API responses
- `change_log` must always be an array

## Ownership Rules

Write owner:
- RFQ Control System

Read owner:
- Dynamic Forecast Management System

Forbidden pattern:
- Forecast must not become a second formal BOM writer unless explicitly designed later

## Sync Rules for Forecast

Forecast should:
- read BOM list from `GET /boms`
- cache BOMs locally for resilience
- preserve last valid cache if internal API becomes unavailable
- show source status in UI

Forecast should not:
- overwrite BOM master records
- silently clear BOM cache on transient source failure

## Suggested Backend Table Split

Recommended internal DB structure:
- `boms`
  - header metadata
- `bom_items`
  - normalized component rows
- optional `bom_versions`
  - if version history needs strict relational tracking later

For phase 1 compatibility, storing `items` as JSON is acceptable if it accelerates test rollout.

## Acceptance Criteria

This contract is ready for implementation when:
- RFQ can save BOMs to internal API using this schema
- Forecast can load BOMs from internal API using this schema
- both systems preserve the same `top_part_no` and `items` semantics
- internal testers can validate create, update, read, and delete flows without Supabase dependency
