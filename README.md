# CRM

This project is a role-based CRM for managing leads, assignments, visits, and booking progress. It has a public lead capture page, an admin workspace for pipeline and agent management, and an agent workspace for handling assigned leads and visits.

## Repository Structure

- `frontend/` - Vite + React application
- `server/` - Express + MongoDB API
- `architecture.md` - application architecture and request flow
- `database-design.md` - MongoDB collections, relationships, and lifecycle rules

## Features Implemented

- Public lead capture form at `/lead-form`
- JWT-based authentication for admins and agents
- Admin dashboard with lead counts, pipeline distribution, and agent booking performance
- Kanban-style lead pipeline grouped by status
- Automatic round-robin lead assignment to active agents
- Manual lead reassignment by admins
- Lead detail view with status updates, notes, activities, and visit scheduling
- Visit management for admins and agents
- Agent dashboard with assigned lead stats, bookings, follow-ups, and visits
- Activity timeline for lead changes

## Tech Stack

### Frontend

- React 19
- React Router 7
- Axios
- Vite
- Tailwind CSS v4

### Backend

- Express 5
- Mongoose
- MongoDB
- JWT
- bcrypt
- dotenv

## How It Runs

The app is split into two independently started services:

1. API server on `http://localhost:3000`
2. Frontend dev server from Vite, which calls the API at `http://localhost:3000/api`

## Local Setup

### Backend

From `server/`:

```bash
npm install
npm run dev
```

Required environment variables in `server/.env`:

- `PORT`
- `DB_URL`
- `JWT_SECRET`
- `ADMIN_SETUP_KEY`

The server connects to MongoDB database name `crm` and exposes a health route at `/api/health`.

### Frontend

From `frontend/`:

```bash
npm install
npm run dev
```

The frontend currently uses a hardcoded API base URL in `frontend/src/services/api.js`, so backend and frontend are expected to run locally with the API on port `3000`.

## Quick Start

Open two terminals from the project root.

### Terminal 1: start the backend

```bash
cd server
npm install
npm run dev
```

### Terminal 2: start the frontend

```bash
cd frontend
npm install
npm run dev
```

### Open the app

- Frontend: use the local Vite URL printed in the terminal, usually `http://localhost:5173`
- API health check: `http://localhost:3000/api/health`
- Public lead form: `http://localhost:5173/lead-form`
- Sign in page: `http://localhost:5173/signin`

## Main Routes

### Public / Auth

- `POST /api/auth/login`
- `POST /api/auth/bootstrap-admin`
- `POST /api/leads`
- `GET /api/health`

### Leads

- `GET /api/leads`
- `GET /api/leads/:id`
- `PUT /api/leads/:id/status`
- `PUT /api/leads/:id/assign`
- `POST /api/leads/:id/notes`
- `DELETE /api/leads/:id`
- `GET /api/leads/:id/visits`
- `GET /api/leads/:id/activities`

### Agents

- `POST /api/agents`
- `GET /api/agents`
- `GET /api/agents/:id/leads`
- `PUT /api/agents/:id`
- `DELETE /api/agents/:id`

### Visits / Dashboard

- `POST /api/visits`
- `GET /api/visits`
- `PUT /api/visits/:id`
- `GET /api/dashboard`
- `GET /api/dashboard/pipeline`

## Roles

### Admin

- View all leads, visits, and active agents
- Create and deactivate agents
- Reassign leads
- Access aggregate dashboard metrics
- Delete leads

### Agent

- Access only assigned leads
- View only own visits
- Update lead status
- Add notes
- Schedule visits only for self

## Current Pipeline Statuses

- `New Lead`
- `Contacted`
- `Requirement Collected`
- `Property Suggested`
- `Visit Scheduled`
- `Visit Completed`
- `Booked`
- `Lost`

## Current Notes About The Implementation

- Lead creation attempts round-robin assignment using `Agent.lastAssignedAt`.
- Agent deletion is a soft deactivation by setting `active: false`.
- Activity history is stored in a separate collection instead of embedded inside leads.
- The public lead form contains a `company` field, but the backend lead schema does not store it.
- There is no test suite in the repository yet.
