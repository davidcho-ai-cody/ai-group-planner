# Current Task

## Sprint 14.6 — Real GPT Evaluation

상태: 준비 완료, 실제 OpenAI 평가 미실행

## 목표

`schedule_v1.md`와 `schedule_v2.md`를 동일한 Trip fixture 및 `gpt-5.5` 조건에서 실행해 Proposal 품질을 비교한다. Executor 연결보다 Prompt 품질 검증을 먼저 완료한다.

## 현재 기준선

- Schedule Proposal API와 개발용 Playground가 구현되어 있다.
- Playground에서 v1/v2 선택, Mock/OpenAI 선택, Prompt·Raw JSON·Parsed Proposal 확인이 가능하다.
- 5개 Prompt 테스트 케이스와 평가 기록용 `EVALUATION.md`가 준비되어 있다.
- 로컬 확인 당시 `OPENAI_API_KEY`와 OpenAI Python SDK가 없어 실제 GPT 평가는 실행하지 못했다.
- `ProposalExecutor`는 인터페이스만 있으며 호출 시 명시적으로 미구현 예외를 발생시킨다.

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

## 완료 조건

- 5개 케이스 × 2개 Prompt 버전의 실제 GPT 결과가 기록되어 있다.
- 각 결과에 평가 항목과 실패 원인이 남아 있다.
- v1/v2 비교 결론과 다음 Prompt 개선안이 근거와 함께 정리되어 있다.
- Frontend lint/build와 Backend compile 검증이 통과한다.

## 이번 Sprint에서 하지 않는 것

- Proposal 실행 및 DB 저장
- Executor API 연결
- Preparation/Expense AI
- Streaming 및 Function Calling

실제 GPT 평가가 끝나기 전에는 Executor를 연결하지 않는다.
