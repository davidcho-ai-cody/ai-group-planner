# CURRENT TASK

> 이 문서는 현재 프로젝트의 진행 상태를 Codex와 ChatGPT가 빠르게 이해하기 위한 문서입니다.
> 완료된 내용은 DEVLOG.md를 참고하고, 장기 로드맵은 PRODUCT_VISION.md와 docs/roadmap.md를 참고합니다.

---

# 현재 상태

Project
AI Group Planner

Branch
feature/react-router

Status
Sprint 12 완료
Sprint 12.5 UX Hotfix 완료
Sprint 13 Expense Module 구현 완료
Sprint 13.1 Schedule UX 완료
Sprint 13.2 Schedule UX Polish 완료
Sprint 13.3 Expense UX Polish 완료

---

# 현재 Sprint

Sprint 13.3 - Expense UX Polish 완료

---

# 현재 구현 상태

## Expense

- Expense Backend 완료
- Expense CRUD 완료
- Expense Summary 완료
- Expense Settlement(MVP) 완료
- Expense Drag & Drop 완료
- DAY 내부 Reorder 완료

## Environment

- API Base URL 환경변수화 완료
- Backend CORS 환경변수화 완료
- Frontend .env.example 추가 완료
- Backend .env.example 추가 완료
- Local/Mobile Test 실행 문서화 완료

---

# 다음 작업

AI Recommendation UX 설계

---

# 완료된 Sprint History

## Sprint 10 - Schedule

- Schedule CRUD 완료
- Schedule Drag & Drop 완료
- Schedule Reorder API 완료

## Sprint 11 - Trip

- Trip CRUD 완료
- Trip 생성/수정 공통 UI 완료
- Trip 삭제 시 관련 Schedule, PreparationItem, Expense 트랜잭션 삭제 완료

## Sprint 12 - Preparation

- Preparation Backend 완료
- Preparation CRUD 완료
- Preparation Progress UI 완료
- Preparation Template 완료
- Preparation Drag & Drop 완료
- Preparation Reorder API 완료

## Sprint 12.5 - UX Hotfix

- Schedule 생성 시 DAY 기준 기본 날짜 자동 입력 완료
- Schedule 생성/수정 Frontend Validation 완료
- Schedule Form Inline Validation Message 완료

## Sprint 13 - Expense

- Expense Backend 완료
- Expense CRUD 완료
- Expense Summary 완료
- Expense Settlement(MVP) 완료
- Expense Drag & Drop 완료
- 환경설정 표준화 완료

---

# 현재 완료된 기능

## Trip

- CRUD 완료

## Schedule

- CRUD 완료
- Timeline 완료
- Drag & Drop 완료
- DAY 기준 날짜 기본값 UX 개선 완료
- Frontend Validation 완료
- Context Menu 완료
- Schedule Duplicate 완료
- 다른 날짜 이동 완료
- Duplicate 후 수정 Dialog 자동 연결 완료
- Move Day 결과 자동 선택 및 스크롤 완료
- Timeline Transition 및 Empty State CTA 완료

## Preparation

- CRUD 완료
- Progress 완료
- Template 완료
- Drag & Drop 완료

## Expense

- CRUD 완료
- Summary 완료
- Settlement(MVP) 완료
- Drag & Drop 완료
- Context Menu 완료
- Expense Duplicate 완료
- 다른 날짜 이동 완료
- 모바일 Summary 및 Settlement UX 개선 완료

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

1. CURRENT_TASK.md 읽기
2. AGENTS.md 읽기
3. PRODUCT_VISION.md 읽기
4. DEVLOG.md 확인
5. NEXT_TASK.md 확인

이후 현재 Task만 진행한다.

명시되지 않은 리팩터링은 하지 않는다.
