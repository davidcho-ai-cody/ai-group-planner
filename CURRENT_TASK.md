# Current Task

## Sprint 14.8 — Executor Integration Test

상태: 완료. 다음 Sprint: **Sprint 15 — Real GPT Evaluation**.

## 검증한 파이프라인

Mock JSON → PromptParser → Proposal → Executor 진입 Validator → TransactionService → ScheduleService → SQLite Test DB.

실제 구현에서는 Executor가 TransactionService.atomic 안에서 Validator를 먼저 호출하고, 통과한 Proposal만 순서대로 실행한다. 검증 실패 시 Executor의 CRUD 단계는 실행되지 않는다.

## 구현 내용

- 신규 파일: `backend/tests/test_ai_pipeline.py`
- pytest fixture는 테스트별 임시 SQLite 파일과 Trip 2개, Schedule 4개를 생성한다.
- 외래키 검사를 활성화하고 운영 `planner.db`는 사용하지 않는다.
- Parser, Validator, Executor, TransactionService, Domain Service는 실제 구현을 사용한다.
- 실패 주입은 SQL 실행 이벤트에서만 수행한다. 성공 응답이나 CRUD를 Mock으로 대체하지 않는다.
- DB 결과는 별도 Session에서 읽어 identity map이 아닌 저장 결과를 확인한다.

## 시나리오

1. UPDATE: 제목·시간 변경과 기존 필드 보존
2. CREATE: 대상 DAY의 MAX(sort_order)+1
3. DELETE: 삭제 및 다른 행 보존
4. MOVE_DAY: DAY·날짜·마지막 순서 변경, 시간 보존
5. DUPLICATE: 복사본 제목과 원본 필드 보존
6. 복합 Proposal: UPDATE → DELETE → CREATE → MOVE_DAY → 단일 commit
7. 중간 SQL 실패: 전체 rollback 및 이후 Operation 미실행
8. 잘못된 schedule_id: 검증 예외, CRUD/commit 없음
9. 시간 충돌: Warning을 반환하면서 실행 성공
10. 실행 순서: SQL 기록과 복사 시점의 제목으로 검증

추가로 잘못된 JSON과 빈 Operation 배열의 Parser 오류를 검증한다.

## 검증 결과

- 신규 12개 및 기존 테스트 포함 pytest **33 passed**
- Python compileall 통과
- git diff --check 통과
- 기존 Pydantic Config 및 datetime.utcnow deprecation 경고는 남아 있다.
- 이전과 동일하게 번들 Python 3.12 + 기존 site-packages + 임시 설치 pytest로 검증했다.

## 영향 범위와 남은 작업

테스트와 문서만 변경했다. 제품 코드, API, Frontend, DB Schema 변경 및 OpenAI 호출은 없다.

이는 요청 시나리오의 통합 검증이지 모든 분기의 coverage 100%를 의미하지 않는다. HTTP 승인 흐름, 동시성, stale proposal, idempotency는 별도 검토 대상이다. 실제 GPT 평가는 아직 수행하지 않았으며 Sprint 15에서 진행한다.
