# AI Group Planner - Architecture

## Project Goal

AI Group Planner는 여러 명이 함께 여행을 계획하고,
AI와 대화하면서 일정, 준비물, 예산을 관리할 수 있는
협업 플랫폼이다.

---

## System Architecture

Client (React)

↓

FastAPI Backend

↓

Service Layer

↓

SQLAlchemy ORM

↓

SQLite (Development)

↓

PostgreSQL (Production)

---

## Backend Structure

app/

api/

services/

models/

schemas/

db/

agents/

---

## AI Layer

AI Agent는 Service Layer를 통해 호출된다.

예)

User

↓

Trip API

↓

Trip Service

↓

AI Agent

↓

LLM

↓

Response

---

## Deployment

Development

- Windows
- VS Code
- FastAPI
- SQLite

Production

- Render
- PostgreSQL
- React