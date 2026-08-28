# Roadmap

기준일: 2026-08-28

## 완료

| Sprint | 상태 | 핵심 결과 |
|---|---|---|
| 10 | 완료 | Schedule CRUD, Timeline, 같은 DAY Drag & Drop, reorder/rollback |
| 11 | 완료 | Trip CRUD, 공용 Form/Dialog, Application Service 삭제 정책 |
| 12 | 완료 | Preparation CRUD, TODO/PACKING, Progress, Template, Drag & Drop |
| 12.5 | 완료 | Schedule 날짜 정합성과 입력 UX 안정화 |
| 13 | 완료 | Expense CRUD, Summary, Settlement MVP, Drag & Drop |
| 13.1 | 완료 | Schedule Context Menu, Duplicate, Move Day |
| 13.2 | 완료 | Schedule 선택/스크롤/Transition/Empty CTA UX |
| 13.3 | 완료 | Expense Context Menu, Duplicate, Move Day, Summary/Settlement UX |
| 14.1 | 완료 | AI 계층, Proposal Schema, MockProvider, Prompt/Parser/Executor 인터페이스 |
| 14.2 | 완료 | OpenAIProvider, Provider 선택, Schedule Proposal API |
| 14.3 | 완료 | Schedule AI Proposal Dialog 및 Preview UI |
| 14.4 | 완료 | 개발용 Playground API/UI, Prompt/Raw/Parsed 뷰, History |
| 14.5 | 완료 | schedule_v2, Version 전환, 5개 테스트 케이스와 평가 Harness |

## Sprint 14.6 — Real GPT Evaluation

상태: 다음 작업

- 동일한 Trip fixture와 `gpt-5.5`로 schedule_v1/v2를 비교한다.
- 5개 테스트 케이스의 정확성, 최소 변경, 잘못된 생성·삭제, Schema 준수를 기록한다.
- `EVALUATION.md`를 실제 결과로 채우고 실패 유형에 근거해 Prompt를 개선한다.
- 실제 평가가 끝날 때까지 Executor는 연결하지 않는다.

## Sprint 15 — Proposal Validation and Execution

상태: Planned

- 도메인별 Proposal Validator와 허용 필드/대상 검증
- Preview 승인 API와 idempotency/중복 승인 방지
- ProposalExecutor에서 기존 ScheduleService 호출
- 원자적 실행, rollback, 실행 결과 및 오류 계약
- 승인 전후 데이터 변경에 대한 stale proposal 방어

## Sprint 16 — Preparation and Expense AI

상태: Planned

- Preparation Prompt/Proposal/Preview/Executor 연결
- Expense Prompt/Proposal/Preview/Executor 연결
- Schedule을 포함한 MIXED Proposal 정책 설계
- 도메인 간 Operation 순서와 실패 처리 검증

## Sprint 17 — Product Expansion Foundation

상태: Planned

- Budget 도메인과 AI 예산 제안
- 영수증 OCR 입력 검토
- Group/Member와 권한 모델
- Realtime Collaboration 및 감사 이력 설계

## 우선순위 원칙

1. Prompt 품질을 측정한 뒤 실행 기능을 연다.
2. Validator와 승인 경계 없이는 AI 변경을 DB에 적용하지 않는다.
3. Executor는 기존 CRUD Service만 호출한다.
4. Schedule 경로가 안정된 뒤 Preparation/Expense로 확장한다.
5. Budget/OCR/Group/Realtime은 Proposal 실행 안정성 이후 진행한다.
