# Development Log

기준일: 2026-08-28
현재 브랜치: `feature/react-router`

## Sprint 10 — Schedule Timeline

- Schedule CRUD와 날짜별 Timeline UI를 구성했다.
- dnd-kit 기반 같은 DAY 내부 Drag & Drop, reorder API, 낙관적 업데이트와 rollback을 구현했다.
- 정렬 계산을 공통 순수 함수로 분리했다.

## Sprint 11 — Trip CRUD

- Trip 생성·조회·수정·삭제를 완성하고 TripForm/TripDialog를 생성·수정에 재사용했다.
- 여행 기간 축소 시 범위를 벗어나는 Schedule이 있으면 409로 거부한다.
- Trip 삭제는 Application Service에서 Schedule, PreparationItem, Expense, Trip을 한 트랜잭션으로 삭제한다.

## Sprint 12 — Preparation

- TODO/PACKING을 단일 PreparationItem 모델로 관리하는 CRUD와 Alembic migration을 추가했다.
- 체크 변경 전용 API, 진행률, 기본 Template, 같은 type 내부 Drag & Drop과 reorder API를 구현했다.
- 중복 Template title은 건너뛰고 생성 후 목록을 한 번만 갱신한다.

## Sprint 12.5 — Schedule 안정화

- Trip 기간과 Schedule DAY/날짜의 정합성을 보강했다.
- 일정 입력 기본값과 날짜 표시 UX를 정리했다.

## Sprint 13 — Expense MVP

- Expense 모델·Schema·Service·Router·migration과 Frontend CRUD를 구현했다.
- 날짜별 정렬/Drag & Drop, Summary, Settlement MVP를 추가했다.
- Frontend API URL과 Backend CORS를 환경변수로 표준화했다.

## Sprint 13.1 — Schedule Context Actions

- Schedule Context Menu에 수정, 삭제, 복제, 다른 날짜 이동, 비활성 AI 항목을 연결했다.
- 복제는 원본 필드를 유지하면서 제목에 `(복사본)`을 붙이고 해당 DAY 마지막 순서를 사용한다.
- 날짜 이동은 Trip 범위의 DAY만 허용하고 시간대를 유지한 채 날짜를 변경한다.

## Sprint 13.2 — Schedule Product UX

- Context Menu 순서와 destructive 표현을 정리했다.
- 복제 후 Edit Dialog 자동 열기, 이동 후 대상 DAY 펼침·선택·스크롤을 구현했다.
- 추가/삭제/이동 Transition과 Empty State CTA를 추가했다.

## Sprint 13.3 — Expense Product UX

- Expense Context Menu, 복제 API, 다른 날짜 이동 API와 DAY Grid Dialog를 구현했다.
- 복제 후 자동 선택/Edit Dialog, 이동 후 자동 선택/스크롤을 연결했다.
- 모바일 Summary, 카드형 Settlement, Empty State CTA를 개선했다.

## Sprint 14.1 — AI Proposal Foundation

- AIService, LLMProvider/MockProvider, PromptBuilder, PromptParser, ProposalExecutor 경계를 만들었다.
- CREATE/UPDATE/DELETE/MOVE_DAY/DUPLICATE/CHECK/UNCHECK Operation Schema를 정의했다.
- Schedule Prompt와 Preparation/Expense placeholder를 추가했다. Executor는 인터페이스만 만들고 실행은 제외했다.

## Sprint 14.2 — OpenAI Provider and Proposal API

- OpenAI Responses API 기반 OpenAIProvider를 추가하고 `OPENAI_API_KEY` 유무에 따라 OpenAI/Mock을 선택한다.
- `POST /ai/schedule/proposal`을 추가해 Trip Context → Prompt → LLM → Parser → Proposal 흐름을 연결했다.
- Provider, Prompt, Parser 실패를 구분하고 OpenAI 의존성을 선택 설치 파일로 분리했다.

## Sprint 14.3 — Proposal Preview UI

- Schedule 탭에 AI 일정 추천 버튼과 자연어 입력 Dialog를 추가했다.
- Proposal Summary와 Operation별 Preview, Loading/Error/Empty 상태를 구현했다.
- 적용 버튼은 안내만 표시하며 Executor나 DB 변경을 호출하지 않는다.

## Sprint 14.4 — AI Playground

- `POST /ai/playground/schedule`에서 Generated Prompt, Raw LLM Response, Parsed Proposal을 반환한다.
- 개발 모드 전용 `/playground`에서 Trip·요청·Mock 선택, Prompt/Raw/Parsed 탭, 복사 기능을 제공한다.
- 최근 10개 요청을 LocalStorage에 저장하고 Prompt 테스트 샘플 구조를 추가했다.

## Sprint 14.5 — Prompt v2 and Evaluation Harness

- 기존 v1을 유지하면서 최소 변경, 관련 없는 일정 보존, ID 규칙, 충돌 Summary, JSON-only 규칙을 강화한 `schedule_v2.md`를 추가했다.
- PromptBuilder와 Playground에서 v1/v2 전환을 지원하고 기본값을 v2로 변경했다.
- 5개 테스트 케이스와 `EVALUATION.md`를 추가했다. 로컬에 API 키와 SDK가 없어 실제 OpenAI 비교 평가는 수행하지 않았으며, 이는 Sprint 14.6으로 이관했다.

## Sprint 14.6 — Proposal Validator (2026-08-31)

- PromptParser와 분리된 읽기 전용 Schedule 비즈니스 Validator 및 Pydantic ValidationResult를 추가했다.
- CREATE/UPDATE/DELETE/MOVE_DAY/DUPLICATE의 Trip 소속, ID, 허용 필드, DAY, 시간 순서를 검증한다.
- 복사된 최종 상태에서 시간 충돌을 Warning으로 반환하고 원본 데이터는 변경하지 않는다.
- Executor 진입 시 검증 실패를 ProposalExecutionNotAllowed로 차단한다. 성공해도 CRUD 실행은 미구현이다.
- API/Provider/DB Schema/Frontend 변경 없음. 실제 GPT 평가 미완료 상태는 유지한다.
- unittest 회귀 테스트 10개, Python compileall, git diff --check를 통과했다. 로컬 venv 런처 경로 오류로 번들 Python 3.12와 기존 site-packages를 사용했다.

## Sprint 14.7 — Proposal Executor

- 승인된 Schedule Proposal의 CREATE/UPDATE/DELETE/MOVE_DAY/DUPLICATE를 기존 ScheduleService 호출로 변환했다.
- TransactionService가 전체 트랜잭션을 소유하고, ScheduleService의 저장 처리를 위임해 단건 API commit 동작을 유지했다.
- Proposal 내부 작업은 flush만 수행하고 마지막 한 번 commit한다. 중간 작업/commit 실패 시 전체 rollback한다.
- ExecutionResult와 안전한 INFO 로그를 추가했다. 민감한 changes나 예외 원문은 로그에 남기지 않는다.
- 진행 중인 호출자 트랜잭션은 거부한다. Executor는 직접 Session/Model을 조작하지 않는다.
- Preparation/Expense 실행, 승인 API, Frontend, AI 호출, DB Schema는 변경하지 않았다.
- pytest 21개 통과. 실제 SQLite에서 중간 실패 후 앞선 UPDATE/DELETE/CREATE까지 복구됨을 확인했다.
- 다음 Sprint: 14.8 Executor Integration Test. 실제 GPT 평가 미완료 상태는 별도로 유지한다.

## Sprint 14.8 — Executor Integration Test

- test_ai_pipeline.py에 요청한 10개 시나리오와 Parser 실패 2개를 추가했다.
- Mock JSON을 실제 Parser/Validator/Executor/TransactionService/ScheduleService로 처리하고 임시 SQLite 파일에서 검증한다.
- Trip 2개와 여러 DAY의 Schedule fixture, 외래키 활성화, 별도 Session의 전체 행 비교를 사용한다.
- SQL 실행 이벤트로 순서를 기록하고 세 번째 Operation 실패 시 앞선 UPDATE/DELETE까지 복원되는 것을 검증했다.
- ExecutionResult의 success, committed operations, warnings, 실패 인덱스와 오류를 확인했다.
- pytest 33개, Python compileall, git diff --check 통과. 제품 코드 변경과 OpenAI 호출은 없다.
- 다음 Sprint: 15 Real GPT Evaluation. 동시성/승인 API/idempotency 검증은 별도 과제로 남는다.

## 현재 상태

- 현재 Sprint: 14.8 Executor Integration Test 완료. 다음 작업: Sprint 15 Real GPT Evaluation
- Proposal 생성과 Preview: 구현 완료
- Schedule Proposal 검증: 구현 완료. API/Preview에는 아직 연결하지 않음
- Schedule Executor CRUD 실행: 구현. HTTP/승인 UI 연결: 미구현
