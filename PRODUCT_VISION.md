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

## AI Monetization Strategy

이 섹션은 Sprint에 포함하지 않는 장기 Roadmap 방향이다. 현재 구현된 과금 기능이나 확정된 요금제가 아니며, 아래 가격·Credit·체험 횟수는 검토용 예시다.

### 기본 철학

AI는 서비스 이용에 필수적인 핵심 기능이 아니라 사용자의 생산성을 높여주는 Premium 기능으로 제공한다.

여행 생성, 일정 관리, 준비물, 지출 관리, 정산 등 기본 기능은 무료로 제공한다. 사용자는 AI 없이도 서비스를 충분히 사용할 수 있어야 한다. AI의 Premium 제공 여부와 관계없이 Proposal → Preview → 사용자 승인 원칙을 유지한다.

### Free Tier

신규 사용자에게 AI 기능의 가치를 경험할 수 있는 무료 체험을 제공한다.

예시:

- AI Proposal 5~10회 무료
- 일정 추천
- 준비물 추천
- Expense 분석

무료 체험의 목적은 기본 기능 이용을 제한하는 것이 아니라 AI가 제공하는 생산성 향상을 경험하도록 하는 것이다.

### AI Credit

AI 사용량은 Credit 기반으로 관리하며, 사용자는 Token이라는 기술 용어를 직접 보지 않는다.

예시:

- 5,000원 충전 → AI Credit 5,000
- AI 호출 1회 → 15 Credit 차감

내부적으로는 OpenAI Token Usage를 이용하여 실제 원가를 계산한다. 충전 금액과 Credit의 환산 비율, 호출별 차감량은 추후 정책으로 확정한다.

### 관리자 원가 계산

관리자는 다음 정보를 확인할 수 있다.

- Model
- Input Tokens
- Output Tokens
- Total Tokens
- Estimated Cost
- Credit 차감량
- Profit

실제 Token 사용량과 Provider 비용 정보는 관리자에게만 제공한다. 사용자에게는 Credit 기준의 이용 정보만 표시한다.

### 사용자 화면

사용자는 Token 대신 Credit과 AI 기능 이용 현황을 본다.

예시:

- 이번 달 AI 사용: 42회
- 남은 Credit: 3,200
- 가장 많이 사용한 AI 기능:
  - 일정 추천
  - 준비물 추천
  - Expense 분석

### 관리자 Dashboard

향후 관리자 기능으로 다음 통계를 제공한다.

- 총 AI 호출 수
- 사용자별 호출 수
- Prompt Version 사용률
- 평균 응답 시간
- Prompt 성공률
- 총 Input Tokens
- 총 Output Tokens
- OpenAI 실제 비용
- Credit 판매 금액
- 예상 수익

### AI Analytics

AI 기능 사용 현황을 분석하여 제품과 Prompt 개선에 활용한다.

예시:

- 일정 추천 사용률
- Expense 분석 사용률
- 가장 많이 요청한 Prompt
- 평균 Proposal Operation 수
- 평균 응답 시간

### 향후 과금 모델

| 상품 | 장기 검토 방향 |
|---|---|
| Free | AI 체험 5~10회 |
| AI Credit | 원하는 만큼 충전 |
| Plus | 월 구독, AI Credit 추가 제공 |
| Pro | 더 높은 사용량, 우선 처리, 새로운 AI 기능 우선 제공 |

기본 여행 관리 기능의 무료 제공 원칙은 유지한다.

### 구현 시점

현재 Sprint에서는 구현하지 않으며, 특정 Sprint에 배정하지 않고 Roadmap의 장기 계획으로만 관리한다.

우선순위는 다음과 같다.

1. GPT 품질 개선
2. Proposal Executor 안정화
3. Preparation/Expense AI
4. AI Monetization

이번 기록은 장기 방향성 문서화만을 위한 것으로, 코드·API·DB·Frontend 및 현재 Sprint 범위를 변경하지 않는다.
