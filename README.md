# TaskFlow — Modern Task Management App

A full-stack task management application built with **NestJS**, **Prisma**, **PostgreSQL**, and **Vue 3** to showcase modern best practices.

## Tech Stack

| Layer      | Technology                                       |
|------------|--------------------------------------------------|
| Backend    | NestJS 11, TypeScript, Passport JWT, Swagger     |
| ORM        | Prisma 6 with PostgreSQL                         |
| Frontend   | Vue 3, Vite, Pinia, Tailwind CSS v4, Vue Router  |
| Database   | PostgreSQL 16 (via Docker)                       |

## Features

- 🔐 **JWT Authentication** — Register, login, and token-based API protection
- 📁 **Projects** — Create color-coded projects to organize work
- ✅ **Kanban Board** — Tasks displayed in Todo / In Progress / Done columns
- 🎯 **Priority Levels** — Low, Medium, High, Urgent with visual badges
- 📅 **Due Dates** — Optional due date tracking per task
- 📚 **Swagger Docs** — Full API documentation at `/api/docs`
- 🎨 **Premium Dark UI** — Glassmorphism, animations, gradient accents

## Getting Started

### Prerequisites

- Node.js 20+
- Docker & Docker Compose
- npm

### 1. Start the Database

```bash
docker compose up -d
```

This starts a PostgreSQL 16 instance on port `5432`.

### 2. Backend Setup

```bash
cd backend
npm install
npx prisma migrate dev --name init
npm run start:dev
```

The API runs on **http://localhost:3001** and Swagger docs at **http://localhost:3001/api/docs**.

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The app runs on **http://localhost:3000** and proxies API calls to the backend.

## Project Structure

```
nestjs-test/
├── docker-compose.yml          # PostgreSQL container
├── backend/
│   ├── prisma/schema.prisma    # Database schema (User, Project, Task)
│   └── src/
│       ├── main.ts             # Bootstrap (CORS, Validation, Swagger)
│       ├── app.module.ts       # Root module
│       ├── prisma/             # Global Prisma service
│       ├── auth/               # JWT auth (register, login, guards)
│       ├── projects/           # Projects CRUD
│       └── tasks/              # Tasks CRUD
└── frontend/src/
    ├── router/                 # Vue Router with auth guards
    ├── stores/                 # Pinia stores (auth, projects, tasks)
    ├── services/               # Axios API client with JWT interceptor
    ├── layouts/                # AppLayout with sidebar
    ├── views/                  # Login, Register, Dashboard, ProjectDetail
    └── types/                  # Shared TypeScript interfaces
```

## NestJS Best Practices Showcased

1. **Modular Architecture** — Each feature is its own module
2. **Global Prisma Module** — `@Global()` for universal DB access
3. **DTOs with Validation** — `class-validator` + `class-transformer`
4. **Global ValidationPipe** — `whitelist`, `forbidNonWhitelisted`, `transform`
5. **Passport JWT Strategy** — Secure auth with `@nestjs/passport`
6. **Async Config** — `JwtModule.registerAsync()` with env variables
7. **Swagger Documentation** — Auto-generated API docs
8. **Resource Ownership** — All queries scoped by `userId`
9. **Cascading Deletes** — Prisma enforces referential integrity
10. **Environment Configuration** — `@nestjs/config` with `.env`
