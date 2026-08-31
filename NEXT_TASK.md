# Next Task

## Sprint 14.8 — Executor Integration Test

Sprint 14.7에서 Schedule Executor와 TransactionService를 구현했다. 다음은 실제 Service/DB를 사용하는 Executor 통합 테스트 보강이다.

1. 복수 Operation 순서와 최종 DB 상태 검증
2. 중간 실패 및 commit 실패 시 전체 rollback 검증 확장
3. Schema/외래키 제약과 동시 요청 검증
4. 승인 여부, stale proposal 및 idempotency 정책 확정
5. 기존 단건 Schedule API 회귀 테스트

Executor의 HTTP/Preview 연결은 아직 없다. 실제 승인 확인은 향후 호출 계층에서 반드시 수행한다.

## 별도 미완료 작업 — Real GPT Evaluation

기존 v1/v2 실제 모델 품질 평가는 미완료이며 아래 계획을 유지한다. Executor 구현 완료를 GPT 품질 평가 완료로 간주하지 않는다.

## 실행 준비

1. `backend/.env.example`을 참고해 `OPENAI_API_KEY`와 `OPENAI_MODEL=gpt-5.5`를 설정한다.
2. `backend/requirements-openai.txt`를 설치한다.
3. Backend와 Frontend를 실행하고 개발 모드의 `/playground`에 접속한다.
4. 동일한 Trip fixture를 v1/v2 평가에 사용한다.

## 평가 작업

- `backend/app/prompts/tests/schedule_case_01.md`부터 `schedule_case_05.md`까지 실행한다.
- 각 케이스를 `schedule_v1.md`, `schedule_v2.md`로 각각 실행한다.
- 다음 항목을 `backend/app/prompts/tests/EVALUATION.md`에 기록한다.
  - Proposal 생성 성공 여부
  - Operation 수와 대상 ID
  - Summary 품질 및 충돌 설명
  - 잘못된 CREATE 여부
  - 잘못된 DELETE 여부
  - JSON Schema 준수 여부
- 실패 패턴을 분류한 뒤 Prompt 개선안을 작성한다.

## 평가 다음 순서

1. 구현된 Schedule Validator를 평가 결과로 보강하고 승인 직전 검증 정책 확정
2. 승인 API 계약 확정
3. 구현된 Schedule Executor의 승인 API 연결 검토
4. 실행 결과 Preview 및 중복 실행 방지
5. Preparation AI Proposal
6. Expense AI Proposal

## 금지 사항

- 실제 GPT 평가 및 승인 경계 검토 없이 사용자 UI에 Executor를 연결하지 않는다.
- AI 출력의 ID나 변경 값을 검증 없이 Service에 전달하지 않는다.
- AI 코드에서 SQLAlchemy Model을 직접 변경하거나 commit하지 않는다.
- MockProvider 성공을 Prompt 품질 검증 결과로 간주하지 않는다.

## 인수인계 체크

- 전체 상태: `PROJECT_STATE.md`
- 현재 작업: `CURRENT_TASK.md`
- API 계약: `docs/api.md`
- 평가 템플릿: `backend/app/prompts/tests/EVALUATION.md`
- 장기 순서: `docs/roadmap.md`
