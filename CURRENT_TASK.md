# Current Task

## Sprint 14.7 — Proposal Executor

상태: Schedule Executor 및 단일 트랜잭션 실행 구현 완료. 다음 Sprint: **14.8 — Executor Integration Test**.

### 실행 구조

승인된 Proposal → TransactionService.atomic → ProposalValidator → Operation 순서대로 ScheduleService → 한 번의 commit.

- Executor는 Session/Model을 직접 조작하지 않고 Service만 호출한다.
- CREATE/UPDATE/DELETE/MOVE_DAY/DUPLICATE 지원. Preparation/Expense 실행은 TODO다.
- 부분 UPDATE는 현재 Schedule과 병합한다. CREATE는 DAY 마지막 순서이며 category 생략 시 기존 ScheduleForm과 같은 TRANSPORT다.
- 검증 실패는 ProposalExecutionNotAllowed. 작업/commit 실패는 전체 rollback 후 success=false다.
- ExecutionResult.executed_operations는 commit된 작업만 포함한다. 실패 시 빈 배열이다.
- failed_operation은 1부터 시작하며 트랜잭션 시작/commit 실패는 null이다.
- 진행 중인 트랜잭션 없는 깨끗한 Session이 필요하다. 호출자 트랜잭션은 임의로 commit/rollback하지 않는다.
- 기존 단건 API commit 동작을 유지한다. Router/API 계약/AI 호출/Frontend/DB Schema는 변경하지 않는다.
- 실제 승인 API와 Preview 적용 버튼은 연결하지 않았다. 호출자가 승인 여부를 보장해야 한다.

### 검증

pytest 21개 통과: 5개 Operation, 순서, 부분 UPDATE, 전체 rollback, commit 실패, 기존 단건 저장, 호출자 트랜잭션 보존을 확인했다.

Python compileall 및 git diff --check 통과. 테스트의 Pydantic Config/datetime.utcnow 경고는 기존 코드에서 발생한다.

아래는 이전 Sprint 기록과 미완료 GPT 평가 계획이다. 현재 구현 여부는 위 내용을 기준으로 한다.

## 이전 Sprint 14.6 — Proposal Validator

상태: Schedule Validator 및 Executor 차단 계층 구현 완료. 실제 GPT 평가는 별도 미완료 작업으로 유지한다.

## 이번 Sprint 결과

- `ProposalValidator.validate(db, trip_id, proposal)`에서 도메인을 분기한다.
- `validate_schedule()`은 Trip/대상 소속, Operation별 필드, DAY, 시간 순서를 검증한다.
- JSON Schema는 기존 PromptParser 책임, 비즈니스 검증은 Validator 책임이다.
- `ValidationResult`는 valid/errors/warnings/has_error를 제공한다.
- 최종 일정의 시간 겹침은 Warning이며 실행 차단 오류가 아니다.
- Executor는 내부 재검증 실패 시 `ProposalExecutionNotAllowed`, 성공 시 기존 미구현 예외를 발생시킨다.
- AI API/Provider/Frontend/DB Schema 변경 및 CRUD 실행은 없다.

아래 Real GPT Evaluation 계획은 다음 작업으로 이관하며, 이번 Sprint에서 수행한 것으로 간주하지 않는다.

## 남은 목표 — Real GPT Evaluation

`schedule_v1.md`와 `schedule_v2.md`를 동일한 Trip fixture 및 `gpt-5.5` 조건에서 실행해 Proposal 품질을 비교한다. Executor 연결보다 Prompt 품질 검증을 먼저 완료한다.

## 현재 기준선

- Schedule Proposal API와 개발용 Playground가 구현되어 있다.
- Playground에서 v1/v2 선택, Mock/OpenAI 선택, Prompt·Raw JSON·Parsed Proposal 확인이 가능하다.
- 5개 Prompt 테스트 케이스와 평가 기록용 `EVALUATION.md`가 준비되어 있다.
- 로컬 확인 당시 `OPENAI_API_KEY`와 OpenAI Python SDK가 없어 실제 GPT 평가는 실행하지 못했다.
- `ProposalExecutor`는 진입 검증만 수행하며 검증 실패는 실행 차단 예외, 성공은 CRUD 미구현 예외를 발생시킨다.

## 작업 순서

1. `backend/.env`에 `OPENAI_API_KEY`와 `OPENAI_MODEL=gpt-5.5`를 설정한다.
2. `backend/requirements-openai.txt`의 선택 의존성을 설치한다.
3. 평가 전용 Trip fixture에 식별 가능한 Schedule 데이터를 준비한다.
4. `/playground`에서 5개 케이스를 v1과 v2로 각각 실행한다.
5. 생성 성공, Operation 수, Summary 품질, 잘못된 CREATE/DELETE, Schema 준수 여부를 기록한다.
6. 결과를 `backend/app/prompts/tests/EVALUATION.md`에 작성한다.
7. 근거가 확인된 규칙만 다음 Prompt 버전에 반영한다.

## 필수 테스트 케이스

1. 둘째 날 점심을 오후 1시로 변경
2. 포켓몬센터를 점심 앞으로 이동
3. 돈키호테 일정 삭제
4. 셋째 날 저녁에 이치란 라멘 추가
5. 둘째 날을 여유롭게 변경

## 다음 GPT 평가의 완료 조건

- 5개 케이스 × 2개 Prompt 버전의 실제 GPT 결과가 기록되어 있다.
- 각 결과에 평가 항목과 실패 원인이 남아 있다.
- v1/v2 비교 결론과 다음 Prompt 개선안이 근거와 함께 정리되어 있다.
- Frontend lint/build와 Backend compile 검증이 통과한다.

## 이번 Sprint에서 하지 않는 것

- Proposal 실행 및 DB 저장
- Executor API 연결
- Preparation/Expense AI
- Streaming 및 Function Calling

실제 GPT 평가가 끝나기 전에는 Executor의 CRUD 실행을 연결하지 않는다.

## Sprint 14.6 검증 결과

- unittest 10개 통과 (금지 필드, ID/Trip, 날짜/시간, Warning, 원본 보존, 실행 차단 포함)
- Python compileall 통과
- git diff --check 통과
- 기존 가상환경 런처의 Python 경로가 유효하지 않아 번들 Python 3.12와 기존 site-packages로 실행했다. 환경 파일은 수정하지 않았다.
