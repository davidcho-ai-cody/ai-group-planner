# CURRENT TASK

> 이 문서는 현재 프로젝트의 진행 상태를 Codex와 ChatGPT가 빠르게 이해하기 위한 문서입니다.
> 완료된 내용은 DEVLOG.md를 참고하고, 장기 로드맵은 PRODUCT_VISION.md와 roadmap.md를 참고합니다.

---

# 현재 상태

Project
AI Group Planner

Branch
feature/react-router

Status
Sprint 12 완료
Sprint 13 시작 전

---

# 현재 우선순위

## 1순위 (UX Hotfix)

### HOTFIX-001
Schedule 생성 시 DAY 버튼에 맞는 날짜를 기본값으로 설정

예)

DAY1 → 여행 시작일

DAY2 → 시작일 +1일

DAY3 → 시작일 +2일

Edit 모드는 기존 날짜 유지

---

### HOTFIX-002

Schedule 생성/수정 시

필수 입력값

- 제목
- 시작시간
- 종료시간

Frontend에서 먼저 검증

Backend 호출 전에 차단

---

### HOTFIX-003

alert("저장 실패")

사용 금지

필드 아래 인라인 Validation 표시

예)

제목을 입력해주세요.

시작시간을 선택해주세요.

---

### HOTFIX-004

scheduleService 오류 처리

tripService

preparationService

와 동일한 방식으로 통일

---

# 다음 Sprint

Sprint 13

Expense Module

예정 작업

- Backend
- API
- CRUD
- Frontend
- Progress
- (필요 시 Drag)

---

# 현재 완료된 기능

## Trip

- CRUD 완료

## Schedule

- CRUD 완료
- Drag & Drop 완료

## Preparation

- CRUD 완료
- Progress 완료
- Template 완료
- Drag & Drop 완료

---

# 개발 원칙

- AGENTS.md 준수
- Component에는 UI만 작성
- Business Logic은 Service 또는 utils
- API 호출은 service
- Backend 검증은 Service
- 작은 단위 Commit 유지
- 완료 후 DEVLOG.md 갱신
- 다음 작업은 NEXT_TASK.md 갱신

---

# Codex 작업 원칙

작업 전

1.
CURRENT_TASK.md 읽기

2.
AGENTS.md 읽기

3.
PRODUCT_VISION.md 읽기

4.
DEVLOG.md 확인

5.
NEXT_TASK.md 확인

이후 현재 Task만 진행한다.

명시되지 않은 리팩터링은 하지 않는다.


# IMPORTANT

코드 수정 전 반드시

- 변경 파일 목록
- 구현 계획
- 영향 범위

를 먼저 설명하고,

사용자의 승인 후 구현을 시작한다.