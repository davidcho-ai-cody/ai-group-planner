# Project State

새로운 Codex 또는 개발자가 5분 안에 현재 구현과 다음 작업을 파악하기 위한 인수인계 문서다.  
기준일: 2026-08-28  
현재 브랜치: `feature/react-router`

## 1. 프로젝트 목적

AI Group Planner는 여행 일정 관리만을 위한 앱이 아니다. Schedule, Preparation, Expense를 하나의 Trip Context로 관리하고, AI가 변경 사항을 Proposal로 제안하면 사용자가 Preview를 확인하고 승인한 뒤 기존 CRUD Service가 실행하는 AI Proposal 기반 여행 Planner다.

AI는 DB를 직접 수정하지 않는다. AI 기능을 사용할 수 없는 상황에서도 수동 CRUD는 독립적으로 완전히 동작해야 한다.

## 2. 현재 완료된 Sprint

### Sprint 10 — Schedule Timeline

Schedule CRUD와 날짜별 Timeline을 구현했다. dnd-kit을 이용해 같은 DAY 안에서 순서를 변경하고, reorder API 실패 시 화면 상태를 rollback한다.

### Sprint 11 — Trip CRUD

Trip 생성·조회·수정·삭제와 공용 TripForm/TripDialog를 완성했다. Trip 삭제는 관련 Schedule, PreparationItem, Expense를 Application Service 트랜잭션에서 먼저 삭제한다.

### Sprint 12 — Preparation

TODO와 PACKING을 단일 PreparationItem으로 관리하는 CRUD를 구현했다. 체크, 진행률, 기본 Template, 같은 type 내부 Drag & Drop 및 reorder를 제공한다.

### Sprint 12.5 — Schedule 안정화

Trip 기간과 Schedule DAY/날짜 정합성을 보강했다. 기본 날짜와 일정 입력 UX를 다듬었다.

### Sprint 13 — Expense MVP

Expense CRUD, 날짜별 정렬과 Drag & Drop, Summary, Settlement MVP를 구현했다. API Base URL과 CORS 환경변수도 표준화했다.

### Sprint 13.1 — Schedule Context Actions

Context Menu에 수정·삭제·복제·다른 날짜 이동을 연결했다. Backend Service가 복제 순서와 Trip DAY 범위를 검증한다.

### Sprint 13.2 — Schedule Product UX

복제 후 Edit Dialog, 날짜 이동 후 대상 DAY 펼침·선택·스크롤을 구현했다. 자연스러운 Transition과 Empty State CTA를 추가했다.

### Sprint 13.3 — Expense Product UX

Expense Context Menu, 복제, 다른 날짜 이동을 Schedule 수준으로 맞췄다. 모바일 Summary, 카드형 Settlement, Empty State CTA를 개선했다.

### Sprint 14.1 — AI Proposal Foundation

AIService, Provider, Prompt Builder/Parser, Proposal Schema, Executor 인터페이스를 분리했다. MockProvider와 Schedule Prompt, Preparation/Expense placeholder를 만들었다.

### Sprint 14.2 — OpenAI Proposal API

OpenAIProvider와 환경변수 기반 Provider 선택을 구현했다. Schedule Context로 Proposal을 생성하는 API와 Provider/Parser 오류 구분을 추가했다.

### Sprint 14.3 — Proposal Preview

Schedule 탭의 AI 요청 Dialog와 Proposal Preview를 구현했다. 적용 버튼은 안내만 표시하며 Executor를 호출하지 않는다.

### Sprint 14.4 — AI Playground

Generated Prompt, Raw JSON, Parsed Proposal을 보여주는 Backend API와 개발 모드 전용 `/playground`를 구현했다. 복사, Mock 선택, 최근 요청 10개 History를 제공한다.

### Sprint 14.5 — Prompt v2

v1을 보존하면서 최소 변경과 ID/JSON 규칙을 강화한 v2를 추가했다. Playground의 Version 선택과 5개 Prompt 테스트 케이스를 구현했지만 실제 OpenAI 평가는 아직 실행하지 않았다.

### Sprint 14.6 — Proposal Validator

읽기 전용 Schedule Validator와 ValidationResult를 구현했다. Trip 소속, 허용 필드, DAY, 시간 순서를 검사하고 충돌은 Warning으로 반환한다. Executor 진입 검증은 추가했지만 실제 CRUD 실행과 AI API/Preview 연결은 아직 하지 않는다.

### Sprint 14.7 — Proposal Executor

승인된 Schedule Proposal을 기존 ScheduleService CRUD로 변환한다. TransactionService가 한 Proposal을 하나의 트랜잭션으로 묶고 실패 시 전체 rollback한다. CREATE/UPDATE/DELETE/MOVE_DAY/DUPLICATE를 지원하며 API/Frontend 승인 연결은 아직 없다.

### Sprint 14.8 — Executor Integration Test

Mock JSON부터 실제 Parser/Validator/Executor/TransactionService/ScheduleService와 SQLite Test DB까지 검증했다. 요청한 10개 시나리오와 Parser 오류 2개를 추가했고 기존 테스트 포함 33개가 통과했다. 제품 코드 변경과 OpenAI 호출은 없다.

## 3. 현재 Architecture

```text
React UI
   ↓ HTTP
FastAPI Router
   ↓
AI API (/ai/schedule/proposal, /ai/playground/schedule)
   ↓
AIService
   ├─→ PromptBuilder + Trip/Schedule/Preparation/Expense Context
   ↓
LLMProvider
   ├─→ OpenAIProvider (OPENAI_API_KEY 있음)
   └─→ MockProvider   (OPENAI_API_KEY 없음 또는 Playground 강제 선택)
   ↓
Raw Proposal JSON
   ↓
PromptParser + Pydantic Proposal Schema
   ↓ HTTP
React Proposal Preview
   ↓ User Approval
ProposalValidator → ValidationResult
   ↓ invalid: ProposalExecutionNotAllowed
ProposalExecutor (Schedule 구현, 승인 API 연결 미구현)
   ↓ TransactionService.atomic: 전체 1회 commit / 실패 rollback
   ↓
ScheduleService / PreparationService / ExpenseService
   ↓
SQLAlchemy → SQLite
```

일반 CRUD 경로는 `React → FastAPI Router → Domain Service → Model → DB`다. Router는 HTTP 변환만 담당하고 비즈니스 규칙과 트랜잭션은 Service에 둔다.

## 4. AI 구조 원칙

- AI는 Proposal만 생성한다.
- 사용자는 Preview를 본 뒤 명시적으로 승인한다.
- Executor만 기존 CRUD Service를 호출한다.
- AI, Provider, Parser, Executor에서 SQL이나 DB를 직접 수정하지 않는다.
- 기존 Service의 검증과 트랜잭션을 재사용한다.
- `ServiceProposalExecutor.execute(db, proposal, trip_id=...)`는 내부 검증 후 기존 ScheduleService를 순서대로 호출한다. 직접 Session/Model을 변경하지 않는다.
- TransactionService가 트랜잭션을 소유한다. 활성 트랜잭션 없는 깨끗한 Session이 필요하며 검증도 같은 트랜잭션 안에서 수행한다.
- 검증 실패는 실행 차단 예외, 작업/commit 실패는 rollback과 실패 결과를 반환한다. Preparation/Expense 실행은 TODO다.

## 5. Prompt 구조

| 항목 | 현재 상태 |
|---|---|
| `schedule_v1.md` | 최초 Schedule Proposal 규칙. 비교 기준으로 유지 |
| `schedule_v2.md` | 최소 변경, 무관한 일정 보존, ID 규칙, 충돌 Summary, JSON-only 규칙 강화. 기본 버전 |
| `preparation.md` | 향후 Preparation AI용 placeholder |
| `expense.md` | 향후 Expense AI용 placeholder |
| Playground | `/playground`, 개발 모드 전용. Prompt/Raw/Parsed 탭 제공 |
| Prompt Version | v1/v2 선택 가능, API 요청에 `prompt_version` 전달 |
| History | 최근 요청 10개를 LocalStorage에 저장해 다시 실행 가능 |
| Prompt Test | `backend/app/prompts/tests/schedule_case_01.md`~`05.md` |
| Evaluation | `EVALUATION.md`에 실제 GPT 결과 기록 예정. 현재 미실행 상태 명시 |

MockProvider 결과는 Parser/API 계약 검증용이며 Prompt 품질 근거가 아니다.

## 6. 현재 구현 완료 기능

| 영역 | 기능 | 상태/비고 |
|---|---|---|
| Trip | Create/Read/Update/Delete | 완료 |
| Trip | 기간 축소 충돌 검증 | 완료, Schedule 범위 충돌 시 409 |
| Trip | 연관 데이터 삭제 | 완료, Application Service 트랜잭션 |
| Schedule | CRUD/Timeline | 완료 |
| Schedule | 같은 DAY Drag & Drop/reorder/rollback | 완료 |
| Schedule | Context Menu/Duplicate/Move Day | 완료 |
| Schedule | 이동 후 펼침·선택·스크롤/Empty CTA | 완료 |
| Preparation | TODO/PACKING CRUD/checked | 완료 |
| Preparation | Progress | 완료 |
| Preparation | 기본 Template/중복 방지 | 완료 |
| Preparation | 같은 type Drag & Drop/reorder/rollback | 완료 |
| Expense | CRUD/날짜별 정렬 | 완료 |
| Expense | Drag & Drop/reorder | 완료 |
| Expense | Context Menu/Duplicate/Move Day | 완료 |
| Expense | Summary/Settlement MVP/Empty CTA | 완료 |
| AI | Proposal Schema/Parser/MockProvider | 완료 |
| AI | OpenAIProvider/환경변수 선택 | 완료 |
| AI | Schedule Proposal API | 완료 |
| AI | Proposal Preview UI | 완료, 적용은 안내만 제공 |
| AI | Playground API/UI | 완료, 개발 모드 전용 |
| AI | Prompt Version v1/v2 | 완료, v2 기본 |
| AI | Prompt Test Harness | 완료 |
| AI | 실제 GPT 품질 평가 | 미완료 |
| AI | Schedule Proposal Validator | 완료, 독립 계층 및 Executor 진입 검증. API 연결 없음 |
| AI | Schedule ProposalExecutor CRUD 실행 | 완료, 전체 단일 트랜잭션. HTTP/승인 UI 연결 없음 |
| AI | Parser → Executor → SQLite 통합 테스트 | 완료, 신규 12개 / 전체 33개 통과. 임시 DB만 사용 |

## 7. 아직 남은 기능

| 우선순위 | 작업 | 이유 |
|---|---|---|
| Priority 1 | Sprint 15 Real GPT Evaluation | 동일 Trip으로 Prompt v1/v2 실제 모델 품질 평가 |
| Priority 2 | 승인 API/Preview 연결 검토 및 추가 통합 검증 | 동시성·stale proposal·idempotency 정책 필요 |
| Priority 3 | Preparation AI, Expense AI | Schedule 실행 경계가 검증된 뒤 동일 패턴으로 확장 |
| Priority 4 | Budget, OCR, Group/Member, Realtime | 핵심 Proposal 흐름 안정화 후 제품 범위를 확장 |

요청한 원자성/rollback 시나리오는 통합 검증했다. 동시 실행, idempotency, stale proposal 감지, 승인/권한과 감사 이력은 별도 과제다. 이번 테스트 완료는 모든 분기의 coverage 100%를 의미하지 않는다.

## 8. 개발 원칙

- `AGENTS.md`를 최우선으로 읽고 Analyze → Design → Review → Implement → Test 순서를 지킨다.
- Backend는 Router → Service → Model → DB 계층을 유지하고 Router를 얇게 둔다.
- 비즈니스 로직과 트랜잭션은 Service Layer에 둔다.
- Frontend Component는 UI에 집중하고 HTTP는 `services/`, 공통 계산은 `utils/`에 둔다.
- 작은 책임 단위로 Component를 분리하되 기존 구조를 먼저 재사용한다.
- CRUD는 일반 코드로 유지하고 AI 전용 CRUD를 중복 작성하지 않는다.
- 중복 코드를 만들지 않고 공통화 가능성을 먼저 검토한다.
- 작업 전 수정 파일과 이유를 알리고, 최소 수정 후 검증과 리뷰 포인트를 남긴다.

## 9. 내일 해야 할 일

1. OpenAI API Key와 `OPENAI_MODEL=gpt-5.5`를 로컬 Backend 환경에 연결한다.
2. OpenAI 선택 의존성을 설치하고 Backend를 재시작한다.
3. 개발 모드에서 Frontend `/playground`를 연다.
4. 동일한 Trip fixture로 5개 Prompt Test를 v1/v2 각각 실행한다.
5. 결과를 `backend/app/prompts/tests/EVALUATION.md`에 기록한다.
6. 실패 유형과 v1/v2 차이를 분석해 Prompt를 개선한다.
7. Sprint 15 평가 결과를 테스트에 반영하고 승인 API 연결을 검토한다.

## 10. 현재 상태

현재 Sprint는 **Sprint 14.8 — Executor Integration Test 완료**이며 다음은 **Sprint 15 — Real GPT Evaluation**이다. 실제 GPT 평가는 아직 미완료다.

Schedule Executor와 전체 rollback은 구현했다. 실제 GPT 평가와 승인 경계 검토 후 HTTP/Preview에 연결한다. 현재 AI API와 적용 버튼은 DB 변경을 수행하지 않는다.

빠른 탐색 순서:

1. `AGENTS.md`
2. `PRODUCT_VISION.md`
3. 이 문서
4. `CURRENT_TASK.md`
5. `NEXT_TASK.md`
6. `docs/api.md`
7. `docs/roadmap.md`
