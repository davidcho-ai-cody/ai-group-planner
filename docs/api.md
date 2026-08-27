# API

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
- Delete the trip
- Commit both operations in one transaction
- 404: Trip not found

----------------------------

## Schedule

GET /schedules/trip/{id}

POST /schedules

PUT /schedules/{id}

DELETE /schedules/{id}

PUT /schedules/trip/{id}/reorder

----------------------------

## Preparation

GET /trips/{id}/preparation-items

POST /trips/{id}/preparation-items

PUT /preparation-items/{item_id}

PUT /preparation-items/{item_id}/checked

DELETE /preparation-items/{item_id}

----------------------------

## Expense

GET /trips/{id}/expenses

POST /trips/{id}/expenses
