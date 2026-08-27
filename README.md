# AI Group Planner

AI와 함께 여행을 계획하는
Group Planner 프로젝트

## Tech Stack

Frontend

- React
- Vite
- TailwindCSS

Backend

- FastAPI
- SQLAlchemy
- SQLite

## 주요 기능

- Trip 관리
- Schedule 관리
- Timeline
- Packing
- Expense
- AI Proposal (예정)

## 개발 상태

현재 MVP 개발 중

Sprint 13 Expense Module 마무리 단계

완료:

- Trip CRUD
- Schedule CRUD / Timeline / Drag & Drop
- Preparation CRUD / Progress / Template / Drag & Drop
- Expense CRUD / Summary / Settlement(MVP) / Drag & Drop
- Environment Configuration Standardization

## Environment Variables

Frontend uses `VITE_API_BASE_URL` to decide where API requests are sent.

Backend uses `BACKEND_CORS_ORIGINS` to decide which frontend origins can call the API.

Copy the example files before running locally.

```bash
cp frontend/.env.example frontend/.env
cp backend/.env.example backend/.env
```

On Windows PowerShell, use:

```powershell
Copy-Item frontend/.env.example frontend/.env
Copy-Item backend/.env.example backend/.env
```

## Local Development

Backend:

```bash
cd backend
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

Frontend:

```bash
cd frontend
npm run dev -- --host
```

For local browser testing, keep this frontend value:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

## Mobile Test

Connect the PC and phone to the same Wi-Fi.

Run the backend and frontend with the Local Development commands above.

Find the PC IP address, then open this URL on the phone:

```text
http://YOUR_PC_IP:5173
```

Set frontend `.env` to point to the PC backend:

```env
VITE_API_BASE_URL=http://YOUR_PC_IP:8000
```

Set backend `.env` to allow the mobile test frontend origin:

```env
BACKEND_CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173,http://YOUR_PC_IP:5173
```

Restart both servers after changing `.env` files.
