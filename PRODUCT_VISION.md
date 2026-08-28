# Product Vision

## 제품 정의

AI Group Planner는 단순한 여행 일정 관리 앱이 아니다. 여행 준비부터 여행 종료까지 Schedule, Preparation, Expense를 한곳에서 관리하고, AI와 사람이 함께 계획을 다듬는 Proposal 기반 Group Planning Platform이다.

## 핵심 가치

- 사용자는 여행의 최종 결정권자다.
- AI는 사용자의 데이터를 바탕으로 변경안을 제안하지만 직접 실행하지 않는다.
- 반복 입력은 줄이고, 변경 내용과 영향을 승인 전에 이해할 수 있게 한다.
- 일정, 여행 준비, 지출을 분리된 기능이 아니라 하나의 Trip Context로 연결한다.

## AI Proposal Workflow

```text
User Request
    ↓
PromptBuilder + Trip Context
    ↓
LLMProvider (OpenAIProvider / MockProvider)
    ↓
Proposal JSON
    ↓
PromptParser / Validator
    ↓
Preview
    ↓
User Approval
    ↓
ProposalExecutor
    ↓
Existing CRUD Services
    ↓
Database
```

현재 구현 범위는 Proposal 생성과 Preview까지다. Approval 이후 Executor와 CRUD 호출은 계획 상태이며, 실제 GPT 품질 평가가 끝난 뒤 연결한다.

## 반드시 지킬 원칙

1. AI는 SQL 또는 DB를 직접 수정하지 않는다.
2. AI 출력은 구조화된 Proposal이며, 자유 형식 응답을 실행 입력으로 사용하지 않는다.
3. 사용자가 Preview를 확인하고 명시적으로 승인해야 변경할 수 있다.
4. Executor만 기존 ScheduleService, PreparationService, ExpenseService를 호출한다.
5. 기존 CRUD의 검증, 트랜잭션, 권한 경계를 재사용한다.
6. 실패한 Proposal은 부분 적용하지 않고 사용자에게 원인을 설명할 수 있어야 한다.

## 핵심 도메인

| 도메인 | 역할 | AI 확장 방향 |
|---|---|---|
| Trip | 여행 기간과 전체 Context의 루트 | 목적지·기간 기반 계획 초안 |
| Schedule | 날짜별 일정과 순서 | 생성, 시간 변경, 이동, 삭제 제안 |
| Preparation | TODO/PACKING 체크리스트 | 목적지·기간 기반 준비 항목 제안 |
| Expense | 날짜별 지출과 정산 기초 | 분류, 예산, 소비 패턴 제안 |

## 제품 단계

- 현재: 수동 CRUD가 완결된 Trip Planning MVP와 Schedule AI Proposal Preview
- 다음: 실제 GPT 평가, Proposal Validator, 승인·실행 경계 구축
- 이후: Preparation/Expense AI Proposal, Budget/OCR, Group Collaboration, Realtime

## 성공 기준

- AI 제안이 최소 변경 원칙을 지키고 잘못된 대상 변경을 만들지 않는다.
- 사용자가 적용 전 변경 내용을 이해할 수 있다.
- AI 기능이 없어도 기존 CRUD는 완전히 동작한다.
- 새 Provider나 새 도메인을 추가해도 기존 UI와 Service를 대규모로 수정하지 않는다.
