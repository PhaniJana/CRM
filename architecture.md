# Architecture

## Overview

The CRM is a two-tier web application:

- A React frontend in `frontend/`
- An Express API backed by MongoDB in `server/`

The frontend is responsible for authentication state, route protection, dashboard rendering, and form workflows. The backend owns business rules such as authentication, role authorization, round-robin assignment, activity logging, visit scheduling, and aggregation for dashboards.

## High-Level Components

### Frontend

- `src/App.jsx` defines route structure and role-based layouts
- `src/services/api.js` creates a shared Axios client with JWT injection
- `src/utils/auth.js` reads and clears auth state from `localStorage`
- `src/components/ProtectedRoute.jsx` guards admin and agent routes
- `src/pages/*` implement page-level workflows for admin, agent, auth, and public lead capture

### Backend

- `src/index.js` starts Express, enables JSON and CORS, connects to MongoDB, and registers all API routers
- `src/routes/*` maps HTTP endpoints to controllers
- `src/controllers/*` contains business logic
- `src/models/*` contains Mongoose schemas for agents, leads, visits, and activities
- `src/middleware/auth.js` verifies JWTs and enforces role checks

## Request Flow

### Public Lead Submission

1. User opens `/lead-form`
2. Frontend posts to `POST /api/leads`
3. Backend validates required fields
4. Backend picks the next active agent using `lastAssignedAt`
5. Backend creates the lead with status `New Lead`
6. Backend creates an activity entry `Lead Created`
7. Frontend shows submission success

### Authenticated Admin or Agent Session

1. User signs in from `/signin`
2. Frontend calls `POST /api/auth/login`
3. API validates password with bcrypt and returns a JWT plus user object
4. Frontend stores `crm_token` and `crm_user` in `localStorage`
5. Protected routes use stored role information to route the user to admin or agent pages
6. Axios sends `Authorization: Bearer <token>` on future API calls

### Lead Management

1. Lead lists are loaded from `GET /api/leads` or `GET /api/agents/:id/leads`
2. Lead detail page loads:
   - lead core data
   - related activities
   - agent list for admin flows
3. Status changes, note additions, assignment changes, and visit scheduling each call dedicated endpoints
4. Most of these actions also create `Activity` records for audit visibility

## Frontend Route Design

### Public Routes

- `/signin`
- `/lead-form`

### Admin Routes

- `/admin/dashboard`
- `/admin/leads`
- `/admin/leads/:id`
- `/admin/visits`
- `/admin/agents`

### Agent Routes

- `/agent/dashboard`
- `/agent/leads`
- `/agent/leads/:id`
- `/agent/visits`

### Redirect Behavior

- `/` redirects to sign-in or the role default dashboard
- Legacy-like routes such as `/dashboard`, `/leads`, and `/visits` redirect by role

## UI Architecture

The UI is organized around shared layout plus role-specific pages:

- `Sidebar` and `Navbar` are reused across admin and agent dashboards
- Pipeline pages use `PipelineColumn` and `LeadCard`
- Lead detail is shared between admin and agent views with a mode flag
- Styling uses Tailwind utility classes with a minimal global stylesheet

The frontend is stateful but simple. Data fetching is page-local using `useEffect`, and server state is not centralized in a client cache.

## Backend Module Responsibilities

### Auth Controller

- Login
- Bootstrap first or additional admin accounts
- JWT issuance with 7-day expiry

### Leads Controller

- Create lead
- List leads with pagination and optional status filtering
- Load lead details with visits and activities
- Update pipeline status
- Assign lead to an agent
- Append notes
- Delete a lead and related visits/activities

### Visits Controller

- Schedule visits
- List all or role-filtered visits
- Update visit data and synchronize lead status for key outcomes

### Agents Controller

- Create agent accounts
- List active agents
- Fetch leads for a specific agent
- Update agent metadata
- Soft-delete agents by setting `active: false`

### Dashboard Controller

- Aggregate top-level admin metrics
- Aggregate pipeline counts
- Compute booking totals per agent

## Authorization Model

Authorization is JWT-based and enforced in middleware plus controller checks.

- `protect` verifies the token and attaches `req.user`
- `requireAdmin` blocks non-admin access to admin endpoints
- `requireSelfOrAdmin` allows admins or the matching resource owner
- Controllers additionally verify lead/visit ownership where needed

Practical access rules:

- Admins can see everything
- Agents can only see assigned leads
- Agents can only schedule visits for themselves
- Agents can only view or modify their own visits

## Data and Business Rules

- New leads default to `New Lead`
- New visits default to `Scheduled`
- Updating a visit to `Completed` updates the related lead to `Visit Completed`
- Updating a visit to `Booked` updates the related lead to `Booked`
- Reassignment updates the selected agent's `lastAssignedAt`
- Activity tracking is append-only from controller actions

## Operational Assumptions

- MongoDB is the only persistent store
- The frontend assumes the API is reachable at `http://localhost:3000/api`
- CORS is enabled broadly with default `cors()` configuration
- No background jobs, queues, cron workflows, or websocket updates are present

## Current Gaps and Constraints

- No automated tests
- No refresh token flow or token revocation
- Secrets are stored in `server/.env`; they should be treated as local-only and rotated if reused elsewhere
- No explicit validation library beyond Mongoose and controller checks
- No rate limiting, audit export, or file attachments
- The frontend lead form captures `company`, but the API currently ignores it
