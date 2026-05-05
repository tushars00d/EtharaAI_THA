# Team Task Manager

A full-stack TypeScript task manager for the assignment: authentication, projects, teams, task assignment, status tracking, dashboard metrics, validation, database relationships, and role-based access control.

## Tech Stack

- React + TypeScript + Vite
- Node.js + Express + TypeScript
- PostgreSQL + Prisma ORM
- JWT authentication + bcrypt password hashing
- Zod request validation
- Recharts dashboard charts
- Railway single-service deployment

## Features

- Signup and login with JWT sessions
- Global roles: `ADMIN` and `MEMBER`
- Admins can create projects, manage members, create tasks, assign tasks, and delete tasks
- Members can view their accessible projects/tasks and update assigned task status
- Dashboard shows project count, task count, overdue count, status chart, and recent tasks
- PostgreSQL schema with proper relations and cascading rules
- API validation and protected REST routes

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Create `.env` from the example:

```bash
cp .env.example .env
```

3. Add your PostgreSQL connection string:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE"
JWT_SECRET="use-a-long-random-secret"
PORT=8080
NODE_ENV=development
```

4. Run migrations and seed demo data:

```bash
npm run db:migrate
npm run db:seed
```

5. Start development:

```bash
npm run dev
```

Frontend: `http://localhost:5173`

Backend: `http://localhost:8080`

Demo users after seeding:

- Admin: `admin@example.com` / `Admin@12345`
- Member: `member@example.com` / `Member@12345`

## REST API

Auth:

- `POST /api/auth/signup`
- `POST /api/auth/login`
- `GET /api/auth/me`

Projects:

- `GET /api/projects`
- `POST /api/projects`
- `GET /api/projects/:id`
- `POST /api/projects/:id/members`
- `DELETE /api/projects/:id/members/:userId`
- `DELETE /api/projects/:id`

Tasks:

- `GET /api/tasks`
- `POST /api/tasks`
- `PUT /api/tasks/:id`
- `DELETE /api/tasks/:id`

Dashboard:

- `GET /api/dashboard`

Users:

- `GET /api/users`

```

