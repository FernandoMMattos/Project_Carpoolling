# Projeto Carona

A full-stack carpooling platform for university students. The goal is to reduce campus parking congestion, lower commute costs, and connect students who share similar routes. The MVP focuses exclusively on **matching** — once connected, users coordinate directly via WhatsApp.

## How it works

1. A student registers and sets up their profile (neighborhood, course, semester)
2. They configure their weekly schedule: for each day, they pick a role (Driver or Passenger) and set exact departure and return times — including biweekly timetables for odd/even weeks
3. The matching algorithm finds students with a complementary role on the same day and ranks them by schedule proximity and geographic distance
4. The user sees a list of matches and contacts them directly via WhatsApp

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 16, React 19, TypeScript |
| Backend | Express 5, TypeScript, Node.js |
| Database | PostgreSQL |
| ORM | Prisma |
| Auth | JWT (stateless) |
| Validation | Zod |
| Structure | Monorepo |

## Project Structure

```
Projeto_Carona/
├── frontend/   # Next.js app (App Router)
└── backend/    # Express REST API
```

## Features

**Authentication**
- Registration with email, password (bcrypt), WhatsApp, course, semester, and neighborhood
- Login with JWT token (7-day expiration)

**User Profile**
- View and edit profile data
- Configure accepted neighborhoods (drivers only)
- Set gender preference for matching

**Weekly Schedule**
- Set a role (Driver or Passenger) per day of the week
- Define exact departure and return times
- Support for biweekly timetables (odd/even weeks)

**Matching**
- Finds users with a complementary role on the same day
- Filters by neighborhood, gender preference, and driver-accepted neighborhoods
- Results ranked by schedule time gap, then geographic distance (Haversine formula)
- Direct link to contact the match on WhatsApp

## Running locally

### Backend

```bash
cd backend
npm install
# Set up your .env with DATABASE_URL and JWT_SECRET
npx prisma migrate dev
npm run dev
```

### Frontend

```bash
cd frontend
npm install
# Set up your .env.local with NEXT_PUBLIC_API_URL
npm run dev
```

## Status

Work in progress — core matching functionality is complete. UI polish and deployment are pending.
