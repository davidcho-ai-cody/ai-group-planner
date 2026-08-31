# Next Task

## Sprint 15 — Real GPT Evaluation

Sprint 14.8의 Mock JSON → Parser → Validator → Executor → SQLite 통합 테스트를 완료했다. 다음 목표는 실제 모델이 생성하는 Schedule Proposal의 정확성과 일관성을 평가하는 것이다.

## 실행 준비

1. 로컬 환경에 OpenAI API Key와 `OPENAI_MODEL=gpt-5.5`를 설정한다.
2. `backend/requirements-openai.txt`의 선택 의존성과 런타임을 확인한다.
3. 개발 모드 `/playground`를 실행한다.
4. 동일한 Trip fixture와 동일 모델로 Prompt v1/v2를 비교한다.

## 평가 작업

- `backend/app/prompts/tests/schedule_case_01.md`부터 `schedule_case_05.md`까지 실행한다.
- 각 케이스를 `schedule_v1.md`, `schedule_v2.md`로 각각 실행한다.
- 결과를 `backend/app/prompts/tests/EVALUATION.md`에 기록한다.
- 생성 성공 여부, Operation 수, 대상 ID, Summary 품질, 잘못된 CREATE/DELETE, Schema 준수를 평가한다.
- 실패 패턴을 분류한 뒤 Prompt 개선안을 작성한다.
- Mock 테스트 성공을 실제 GPT 품질 검증으로 간주하지 않는다.

## 평가 이후

1. 실제 응답을 바탕으로 Validator 및 통합 테스트 보강
2. 사용자 승인 API와 실행 결과 Preview 계약 확정
3. stale proposal, idempotency, 동시 요청 정책과 추가 검증
4. Preparation/Expense AI Proposal 확장

## 안전 경계

- 현재 HTTP/Preview는 Executor와 연결되어 있지 않다.
- 실제 GPT 평가가 운영 DB 변경을 의미하지 않는다. 평가 단계에서는 Proposal을 생성·검토한다.
- AI 출력의 ID·필드를 검증 없이 실행하지 않는다.
- 승인 경계를 검토하기 전 사용자 UI에 Executor를 연결하지 않는다.
- Executor는 직접 Session/Model을 조작하지 않고 기존 Service를 호출한다.

## 참고 문서

- 현재 상태: `PROJECT_STATE.md`
- 완료된 통합 검증: `CURRENT_TASK.md`
- 테스트: `backend/tests/test_ai_pipeline.py`
- 평가 기록: `backend/app/prompts/tests/EVALUATION.md`
