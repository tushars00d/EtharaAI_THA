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

## Railway Deployment

Railway currently lists a Free plan at `$0/mo` with limited included resources. Keep the deployment small, use one web service plus one PostgreSQL database, and watch usage in Railway's dashboard so it stays within the free allowance.

1. Push this project to GitHub.

2. In Railway, create a new project from the GitHub repo.

3. Add a PostgreSQL database in the same Railway project.

4. Set environment variables on the web service:

```env
DATABASE_URL=${{Postgres.DATABASE_URL}}
JWT_SECRET=your-long-random-secret
NODE_ENV=production
```

5. Railway will use `railway.json`:

- Build: `npm run build`
- Start: `npm run db:deploy && npm run start`

6. Open the generated Railway domain. The Express server serves both the REST API and the built React app.

7. Optional demo data:

Run this once from Railway shell or locally against the Railway database:

```bash
npm run db:seed
```

## Submission Checklist

- Live Railway URL
- GitHub repository URL
- README included
- 2-5 minute demo video showing signup/login, project creation, team management, task assignment, status updates, dashboard, and role restrictions

## Notes

For a completely free submission, do not add paid Railway services, keep only one app service and one small PostgreSQL instance, and monitor the Railway usage page. Pricing can change, so confirm the current free allowance before final submission.
