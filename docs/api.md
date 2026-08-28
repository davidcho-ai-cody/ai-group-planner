# API Reference

기준: 현재 FastAPI Router 및 Pydantic Schema
Base URL 예시: `http://127.0.0.1:8000`

## 공통 오류

- `400 Bad Request`: DAY/날짜/정렬 요청이 Trip 또는 도메인 규칙을 위반함
- `404 Not Found`: Trip 또는 대상 리소스가 없음
- `409 Conflict`: Trip 기간 축소가 기존 Schedule과 충돌함
- `422 Unprocessable Entity`: Pydantic 요청 검증 실패
- `500 Internal Server Error`: AI Prompt 생성 또는 Provider 설정 실패
- `502 Bad Gateway`: LLM 호출 실패 또는 Proposal JSON 파싱 실패

## Trip

| Method | Path | Request | Response |
|---|---|---|---|
| POST | `/trips` | `TripCreate` | `201 TripRead` |
| GET | `/trips` | 없음 | `200 TripRead[]` |
| GET | `/trips/{trip_id}` | 없음 | `200 TripRead` |
| PUT | `/trips/{trip_id}` | `TripUpdate` | `200 TripRead` |
| DELETE | `/trips/{trip_id}` | 없음 | `204` |

Trip write 필드: `title`, `description?`, `start_date`, `end_date`. 삭제 시 Application Service가 Schedule, PreparationItem, Expense, Trip 순으로 같은 트랜잭션에서 삭제한다.

## Schedule

| Method | Path | Request | Response |
|---|---|---|---|
| POST | `/schedules` | `ScheduleCreate` | `200 ScheduleResponse` |
| GET | `/schedules/trip/{trip_id}` | 없음 | `200 ScheduleResponse[]` |
| PUT | `/schedules/{schedule_id}` | `ScheduleCreate` | `200 ScheduleResponse` |
| DELETE | `/schedules/{schedule_id}` | 없음 | `200 {"message":"deleted"}` |
| PUT | `/schedules/trip/{trip_id}/reorder` | 아래 참조 | `200 ScheduleResponse[]` |
| POST | `/schedules/{schedule_id}/duplicate` | 없음 | `200 ScheduleResponse` |
| PUT | `/schedules/{schedule_id}/move-day` | 아래 참조 | `200 ScheduleResponse` |

`ScheduleCreate`: `trip_id`, `day_no`, `sort_order`, `category`, `title`, `content?`, `location?`, `start_time?`, `end_time?`, `memo?`.

```json
{
  "day_no": 2,
  "schedule_ids": [5, 2, 7]
}
```

Reorder는 지정 DAY의 모든 ID를 중복·누락 없이 전달해야 한다.

```json
{
  "day_no": 4
}
```

Move Day는 Trip 범위만 허용하고 기존 시각을 유지한 채 대상 DAY 날짜로 변경한다.

## Preparation

| Method | Path | Request | Response |
|---|---|---|---|
| GET | `/trips/{trip_id}/preparation-items` | 없음 | `200 PreparationItemResponse[]` |
| POST | `/trips/{trip_id}/preparation-items` | `PreparationItemCreate` | `201 PreparationItemResponse` |
| PUT | `/preparation-items/{item_id}` | `PreparationItemUpdate` | `200 PreparationItemResponse` |
| PUT | `/preparation-items/{item_id}/checked` | `{"checked": boolean}` | `200 PreparationItemResponse` |
| DELETE | `/preparation-items/{item_id}` | 없음 | `204` |
| PUT | `/trips/{trip_id}/preparation-items/reorder` | 아래 참조 | `200 PreparationItemResponse[]` |

Create/Update 필드: `type`(`TODO` 또는 `PACKING`), `title`, `description?`.

```json
{
  "type": "TODO",
  "item_ids": [5, 2, 7]
}
```

Reorder는 같은 Trip과 type의 전체 항목을 중복·누락 없이 전달해야 한다.

## Expense

| Method | Path | Request | Response |
|---|---|---|---|
| GET | `/trips/{trip_id}/expenses` | 없음 | `200 ExpenseResponse[]` |
| POST | `/trips/{trip_id}/expenses` | `ExpenseCreate` | `201 ExpenseResponse` |
| PUT | `/expenses/{expense_id}` | `ExpenseUpdate` | `200 ExpenseResponse` |
| DELETE | `/expenses/{expense_id}` | 없음 | `204` |
| PUT | `/trips/{trip_id}/expenses/reorder` | 아래 참조 | `200 ExpenseResponse[]` |
| POST | `/expenses/{expense_id}/duplicate` | 없음 | `200 ExpenseResponse` |
| PUT | `/expenses/{expense_id}/move-day` | `{"day_no": integer}` | `200 ExpenseResponse` |

Create/Update 필드: `title`, `amount`, `payer`, `category`, `memo?`, `expense_date`, `schedule_id?`.

Category: `FOOD`, `CAFE`, `TRANSPORT`, `HOTEL`, `FLIGHT`, `SHOPPING`, `TOUR`, `ACTIVITY`, `ETC`.

```json
{
  "expense_date": "2026-09-11",
  "expense_ids": [3, 8, 9]
}
```

Move Day는 `expense_date`를 선택한 DAY 날짜로 바꾸며 Trip 범위를 벗어나면 400을 반환한다.

## AI Schedule Proposal

### `POST /ai/schedule/proposal`

Trip, Schedule, Preparation, Expense Context와 사용자 요청으로 Schedule Proposal을 생성한다. `OPENAI_API_KEY`가 있으면 OpenAIProvider, 없으면 MockProvider를 사용한다. 기본 Prompt는 `schedule_v2.md`다.

Request:

```json
{
  "trip_id": 1,
  "user_request": "둘째 날 점심을 오후 1시로 변경해줘."
}
```

Response:

```json
{
  "proposal_type": "SCHEDULE",
  "summary": "요청한 점심 일정의 시간을 변경합니다.",
  "operations": [
    {
      "operation_type": "UPDATE",
      "target": "SCHEDULE",
      "changes": {
        "schedule_id": 12,
        "start_time": "2026-09-11T13:00:00"
      }
    }
  ]
}
```

Proposal type: `SCHEDULE`, `PREPARATION`, `EXPENSE`, `MIXED`.

Operation type: `CREATE`, `UPDATE`, `DELETE`, `MOVE_DAY`, `DUPLICATE`, `CHECK`, `UNCHECK`.
Target: `SCHEDULE`, `PREPARATION`, `EXPENSE`.

이 API는 Proposal만 반환하며 DB를 수정하지 않는다.

## AI Schedule Playground

### `POST /ai/playground/schedule`

개발자용 Prompt 실험 API다. 최종 Prompt, Raw LLM Response, Parsed Proposal을 함께 반환한다.

Request:

```json
{
  "trip_id": 1,
  "user_request": "돈키호테 일정을 삭제해줘.",
  "use_mock": false,
  "prompt_version": "schedule_v2.md"
}
```

- `use_mock`: 선택, 기본 `false`. `true`이면 API 키와 무관하게 MockProvider 사용
- `prompt_version`: 선택, `schedule_v1.md` 또는 `schedule_v2.md`; 기본 v2

Response:

```json
{
  "prompt_version": "schedule_v2.md",
  "generated_prompt": "...",
  "raw_response": "{...}",
  "parsed_proposal": {
    "proposal_type": "SCHEDULE",
    "summary": "...",
    "operations": [
      {
        "operation_type": "DELETE",
        "target": "SCHEDULE",
        "changes": {"schedule_id": 15}
      }
    ]
  }
}
```

Frontend `/playground`는 `import.meta.env.DEV`일 때만 라우트가 노출된다.

## Proposal Executor API

상태: **Planned — 현재 Router 없음**

- 현재 `ProposalExecutor`와 `ServiceProposalExecutor`는 인터페이스 경계만 존재한다.
- `ServiceProposalExecutor.execute()`는 명시적인 미구현 예외를 발생시킨다.
- 실제 GPT 평가와 Proposal Validator가 완료된 뒤 승인 API 계약을 확정한다.
- 구현 시에도 Executor는 SQL/DB를 직접 변경하지 않고 기존 도메인 Service만 호출한다.

## AI 환경변수

```env
OPENAI_API_KEY=
OPENAI_MODEL=gpt-5.5
```

OpenAI SDK는 기본 의존성과 분리된 `backend/requirements-openai.txt`로 설치한다.
