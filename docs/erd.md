# ERD

## Trip

- id
- title
- description
- start_date
- end_date
- owner
- created_at
- updated_at

## Schedule

- id
- trip_id (FK → Trip.id)
- day_no
- sort_order
- category
- title
- content
- location
- start_time
- end_time
- memo
- is_completed
- created_at
- updated_at

## PreparationItem

- id
- trip_id (FK → Trip.id)
- type (TODO | PACKING)
- title
- description
- checked
- sort_order
- created_at
- updated_at

Relationships

- Trip 1:N Schedule
- Trip 1:N PreparationItem
