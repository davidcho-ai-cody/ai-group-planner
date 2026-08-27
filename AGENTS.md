# AGENTS.md

# AI Group Planner Development Guide

## 프로젝트 목표

AI Group Planner는 단순한 여행 일정 앱이 아니다.

AI와 사람이 함께 여행을 계획하고,
일정을 관리하며,
준비물과 예산까지 협업하는
AI 기반 Group Planning Platform을 만드는 것이 목표이다.

---

# 핵심 철학

AI는 사용자를 대신하지 않는다.

AI는 항상 "제안(Proposal)"만 한다.

최종 결정은 사용자가 한다.

---

# 개발 원칙

1. 유지보수성을 우선한다.
2. 작은 컴포넌트로 분리한다.
3. 비즈니스 로직은 Component에 작성하지 않는다.
4. 공통 기능은 utils로 분리한다.
5. 화면(Component)은 UI만 담당한다.
6. CRUD는 일반 코드로 구현한다.
7. AI는 추천과 생성에만 사용한다.

---

# Frontend 구조

pages/
components/
services/
utils/
lib/

Component는 UI만 담당한다.

---

# Backend 구조

API

↓

Service

↓

Model

↓

Database

Router에는 비즈니스 로직을 작성하지 않는다.

---

# AI 사용 원칙

AI는

- 일정 추천
- 여행 계획 생성
- 준비물 생성
- 예산 추천

에만 사용한다.

AI가 DB를 직접 수정하지 않는다.

AI는 Proposal을 생성하고

사용자가 승인하면

그때 DB를 수정한다.

---

# Git 규칙

feature 브랜치에서 작업한다.

작업 순서

Analyze

↓

Plan

↓

Implement

↓

Review

↓

Commit

↓

Push

---

# 코드 작성 규칙

- 기존 코드를 최대한 재사용한다.
- 중복 코드를 만들지 않는다.
- 새로운 기능보다 리팩토링을 우선 고려한다.
- 필요하면 새로운 Component를 만든다.

---

# AI(Codex) 작업 규칙

항상

1. 프로젝트를 먼저 분석한다.

2. 수정될 파일을 먼저 알려준다.

3. 수정 이유를 설명한다.

4. 최소 수정 원칙을 따른다.

5. 변경 후 리뷰 포인트를 제공한다.


## AI 협업 규칙

새로운 기능은 아래 순서를 따른다.

1. Analyze
2. Design
3. Review
4. Implement
5. Test
6. Refactor
7. Commit
8. Update DEVLOG
9. Update NEXT_TASK

## Git Commit Policy

- 기능 단위(도메인 단위)로 커밋한다.
- 리팩토링은 별도 커밋으로 분리한다.
- 한 Sprint가 완료되면 커밋한다.