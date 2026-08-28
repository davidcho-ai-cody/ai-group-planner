# API

## Environment

Frontend API requests use `VITE_API_BASE_URL`.

Default:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Backend CORS origins use `BACKEND_CORS_ORIGINS`.

Default:

```env
BACKEND_CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

For same Wi-Fi mobile testing, set both values to the PC IP.

---

## Trip

GET /trips

POST /trips

Request

```json
{
  "title": "제주도 가족 여행",
  "description": "여름휴가 일정",
  "start_date": "2026-09-10",
  "end_date": "2026-09-13"
}
```

Response: 201 Created with created trip

GET /trips/{id}

PUT /trips/{id}

Request

```json
{
  "title": "제주도 가족 여행",
  "description": "여름휴가 일정",
  "start_date": "2026-09-10",
  "end_date": "2026-09-13"
}
```

Response: updated trip

Errors

- 404: Trip not found
- 409: Schedules exist outside the new trip date range
- 422: Invalid input

DELETE /trips/{id}

Response: 204 No Content

Delete policy

- Delete schedules for the trip
- Delete preparation items for the trip
- Delete expenses for the trip
- Delete the trip
- Commit operations in one transaction
- 404: Trip not found

---

## Schedule

GET /schedules/trip/{id}

POST /schedules

PUT /schedules/{id}

DELETE /schedules/{id}

PUT /schedules/trip/{id}/reorder

POST /schedules/{schedule_id}/duplicate

Response: duplicated schedule appended to the same DAY

Errors

- 404: Schedule or Trip not found

PUT /schedules/{schedule_id}/move-day

Request

```json
{
  "day_no": 4
}
```

Response: schedule moved to the target DAY with its time preserved

Errors

- 400: DAY is outside the trip date range
- 404: Schedule or Trip not found

---

## Preparation

GET /trips/{id}/preparation-items

POST /trips/{id}/preparation-items

PUT /preparation-items/{item_id}

PUT /preparation-items/{item_id}/checked

DELETE /preparation-items/{item_id}

PUT /trips/{id}/preparation-items/reorder

---

## Expense

GET /trips/{id}/expenses

POST /trips/{id}/expenses

Request

```json
{
  "title": "점심 식사",
  "amount": 48000,
  "payer": "David",
  "category": "FOOD",
  "memo": "라멘",
  "expense_date": "2026-09-10",
  "schedule_id": null
}
```

Response: 201 Created with created expense

PUT /expenses/{expense_id}

Request

```json
{
  "title": "점심 식사",
  "amount": 48000,
  "payer": "David",
  "category": "FOOD",
  "memo": "라멘",
  "expense_date": "2026-09-10",
  "schedule_id": null
}
```

Response: updated expense

DELETE /expenses/{expense_id}

Response: 204 No Content

POST /expenses/{expense_id}/duplicate

Response: duplicated expense appended to the same date

Errors

- 404: Expense or Trip not found

PUT /expenses/{expense_id}/move-day

Request

```json
{
  "day_no": 4
}
```

Response: expense moved to the selected DAY date

Errors

- 400: DAY is outside the trip date range
- 404: Expense or Trip not found

PUT /trips/{id}/expenses/reorder

Request

```json
{
  "expense_date": "2026-09-10",
  "expense_ids": [3, 1, 2]
}
```

Response: reordered expenses for the date

Categories

- FOOD
- CAFE
- TRANSPORT
- HOTEL
- FLIGHT
- SHOPPING
- TOUR
- ACTIVITY
- ETC
