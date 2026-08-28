# DEVLOG

---

## 2026-08-28

### Sprint 13.3 완료 - Expense UX Polish

- Expense Context Menu 액션 순서 및 구분선 개선
- Expense Duplicate API 및 복제 후 수정 Dialog 자동 오픈
- Expense Move Day API 및 공통 DAY Grid Dialog 적용
- Move 성공 후 자동 선택 및 부드러운 스크롤
- Expense 추가/이동 fade-in, 삭제 fade-out Transition
- 빈 DAY 지출 추가 CTA 제공
- 모바일 Summary 5개 지표 카드 개선
- Settlement 송금 대상 카드 UI 적용

### Sprint 13.2 완료 - Schedule UX Polish

- Schedule Context Menu 액션 순서 및 구분선 개선
- Duplicate 성공 후 복제본 자동 선택 및 수정 Dialog 오픈
- Move Day 성공 후 이동 카드 자동 선택 및 부드러운 스크롤
- Timeline 추가/이동 fade-in, 삭제 fade-out Transition
- 빈 DAY에 일정 추가 CTA 제공

### Sprint 13.1 완료 - Schedule UX

- Schedule Context Menu 수정/삭제 연결
- Schedule Duplicate API 및 UI 연결
- 복제 일정의 같은 DAY 마지막 순서 배치
- Schedule Move Day API 및 DAY 선택 Dialog 구현
- 이동 시 시작/종료 시간 유지 및 날짜 자동 변경
- Trip 범위 밖 DAY 요청 400 처리
- 모바일 DAY 버튼 Grid 및 메뉴 바깥 클릭/Escape 닫기 지원

## 2026-08-27

### Sprint 10 완료 - Schedule

- TimelineDay 분리
- dateUtils 생성
- Schedule CRUD 완료
- 일정 수정 기능
- 일정 삭제 기능
- 같은 날짜 내 일정 Drag & Drop
- 일정 순서 저장 및 실패 시 Rollback
- Schedule Reorder API 완료

### Sprint 11 완료 - Trip

- Trip 생성 기능
- Trip 수정 기능
- Trip 삭제 기능
- 생성/수정 TripForm 및 TripDialog 재사용
- Application Service 기반 Schedule 및 Trip 트랜잭션 삭제
- Trip 삭제 시 PreparationItem 트랜잭션 삭제
- 여행 기간 축소 시 일정 충돌 방지
- Trip CRUD 완료

### Sprint 12 완료 - Preparation

- PreparationItem Backend 모델 및 Migration
- Preparation CRUD API
- TODO/PACKING Enum 및 checked 전용 PUT API
- Preparation Reorder API
- Preparation Frontend Service
- PreparationItem, PreparationSection 기본 CRUD UI
- PreparationForm, PreparationDialog 생성/수정 공통 UI
- Preparation TripDetailPage 연결
- Preparation Progress UI
- Preparation Template
- Preparation Drag & Drop
- Preparation CRUD 완료

### Sprint 12.5 완료 - UX Hotfix

- Schedule 생성 시 DAY 기준 기본 날짜 자동 입력
- DAY1은 여행 시작일, DAY2 이상은 여행 시작일 기준 날짜 offset 적용
- Schedule 생성/수정 Frontend Validation
- 제목, 시작시간, 종료시간 필수값 검증
- Backend 호출 전 Validation 실패 차단
- Inline Validation Message 표시
- Schedule 저장 실패 alert 제거
- 서버 오류와 클라이언트 Validation 오류 표시 분리

### Sprint 13 진행 - Expense

- Expense Module 구현
- Expense Backend 모델, Schema, Service, API 추가
- Expense CRUD 구현
- Expense Reorder API 구현
- Trip 삭제 시 Expense 트랜잭션 삭제 연결
- Expense Frontend Service 추가
- Expense Form/Dialog/Item/Section 구성
- Expense Summary 구현
- Expense Settlement(MVP) 구현
- Expense DAY 내부 Drag & Drop 구현
- Expense Context Menu 기본 구조 추가
- Environment Configuration Standardization
- API Base URL 환경변수화
- Backend CORS 환경변수화
- Frontend .env.example 추가
- Backend .env.example 추가
- Mobile Test 지원 문서화

### 현재 진행률

Sprint 13 Expense Module 거의 완료
다음 작업은 Expense UX 개선

### 다음 작업

- Expense UX 개선
- Context Menu (... 메뉴)
- Schedule 다른 날짜 이동
- Schedule 복제
- Expense Context Menu
- AI Recommendation 기반 UX

### 메모

Timeline 구조가 안정화됨.

Preparation 구조는 Expense Frontend 설계에 재사용됨.

Schedule UX Hotfix는 Frontend UX만 변경했고 Backend API 계약은 유지함.

환경설정은 Frontend `VITE_API_BASE_URL`, Backend `BACKEND_CORS_ORIGINS` 기준으로 표준화됨.
