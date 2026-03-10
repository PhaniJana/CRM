# Database Design

## Overview

The backend uses MongoDB through Mongoose and connects to database `crm`. The application currently uses four main collections:

- `agents`
- `leads`
- `visits`
- `activities`

The design is relational in behavior but implemented with MongoDB references between collections.

## Collections

### Agents

Model: `Agent`

Fields:

- `_id`
- `name` - required string
- `email` - required string, unique
- `password` - required hashed string
- `role` - enum: `admin | agent`, default `agent`
- `active` - boolean, default `true`
- `lastAssignedAt` - date, nullable, used for round-robin lead assignment
- `createdAt`
- `updatedAt`

Purpose:

- Stores both admins and agents
- Supports login and authorization
- Tracks which agent should receive the next auto-assigned lead

Notes:

- Passwords are hashed with bcrypt before persistence
- Deleting an agent in the app does not remove the document; it marks `active: false`

### Leads

Model: `Lead`

Fields:

- `_id`
- `name` - required string
- `email` - required string
- `phone` - required string
- `status` - enum:
  - `New Lead`
  - `Contacted`
  - `Requirement Collected`
  - `Property Suggested`
  - `Visit Scheduled`
  - `Visit Completed`
  - `Booked`
  - `Lost`
- `source` - enum:
  - `Website`
  - `Phone`
  - `Email`
  - `Referral`
  - `Social Media`
  - `Other`
- `assignedTo` - nullable reference to `Agent`
- `notes` - optional string
- `createdAt`
- `updatedAt`

Purpose:

- Central record for each prospect/customer
- Drives both the pipeline and dashboard aggregates

Notes:

- Public lead creation sets initial status to `New Lead`
- Leads may exist with `assignedTo: null` if no active agent is available
- Notes are stored as one concatenated text field, not a separate note collection

### Visits

Model: `Visit`

Fields:

- `_id`
- `lead` - required reference to `Lead`
- `agent` - required reference to `Agent`
- `property_name` - required string
- `visit_date` - required date
- `visit_status` - enum:
  - `Scheduled`
  - `Completed`
  - `Cancelled`
  - `No Show`
  - `Booked`
- `createdAt`
- `updatedAt`

Purpose:

- Stores property visit events associated with leads
- Supports scheduling and outcome tracking

Notes:

- Creating a visit updates the related lead to `Visit Scheduled`
- Updating a visit to `Completed` updates the lead to `Visit Completed`
- Updating a visit to `Booked` updates the lead to `Booked`

### Activities

Model: `Activity`

Fields:

- `_id`
- `lead` - required reference to `Lead`
- `agent` - nullable reference to `Agent`
- `action` - required string
- `metadata` - mixed object, default `{}`
- `createdAt`
- `updatedAt`

Purpose:

- Append-only audit timeline for lead-related actions

Typical actions:

- `Lead Created`
- `Agent Assigned`
- pipeline status names such as `Contacted`
- `Visit Scheduled`
- `Visit Completed`
- `Visit Booked`
- `Note Added`

Notes:

- `metadata` stores contextual payloads like note text, visit ID, assigned-by user ID, source, and property name
- Activities are deleted when a lead is deleted

## Relationships

- One `Agent` can be assigned to many `Lead` documents
- One `Lead` belongs to zero or one assigned `Agent`
- One `Lead` can have many `Visit` documents
- One `Visit` belongs to one `Lead`
- One `Visit` belongs to one `Agent`
- One `Lead` can have many `Activity` documents
- One `Activity` may optionally reference one `Agent`

## Lifecycle Rules

### Lead Creation

- A new lead is inserted
- `assignedTo` is set using the least recently assigned active agent
- An activity record is created

### Lead Reassignment

- `assignedTo` is updated to the chosen active agent
- The target agent's `lastAssignedAt` is refreshed
- An `Agent Assigned` activity is created

### Lead Notes

- New note text is appended to the existing `notes` field with a newline
- A `Note Added` activity is created

### Lead Deletion

- Lead document is deleted
- Related `visits` are deleted
- Related `activities` are deleted

### Agent Deactivation

- Agent stays in the database
- `active` is set to `false`
- Existing lead references are not automatically reassigned

## Query Patterns In Use

- List leads with pagination and optional status filter
- List leads for the currently signed-in agent
- Fetch one lead with populated assigned agent
- Fetch visits for one lead
- Fetch activities for one lead
- Fetch all visits, filtered by current agent when needed
- Count leads by status for dashboard and pipeline views
- Count booked leads per agent for performance reporting

## Validation and Constraints

- Mongoose enforces required fields and enums
- `Agent.email` is unique
- Role checks are enforced at the API layer, not in the schema layer
- Referential integrity is application-managed; MongoDB does not enforce foreign keys

## Indexing Considerations

Only one explicit uniqueness constraint is visible in code:

- unique index on `agents.email`

Additional indexes that would help this design in production:

- `leads.assignedTo`
- `leads.status`
- `visits.lead`
- `visits.agent`
- `visits.visit_date`
- `activities.lead`
- compound index on `agents.active`, `agents.role`, `agents.lastAssignedAt`

## Design Tradeoffs

- Separate `activities` collection keeps audit history flexible and append-only
- Referenced `visits` and `activities` avoid unbounded array growth on lead documents
- Storing notes as a single text blob is simple but weak for querying and authorship
- `lastAssignedAt` is enough for lightweight round-robin assignment without a dedicated queue

## Current Mismatches and Risks

- The frontend lead form includes a `company` field that is not stored in `Lead`
- Soft-deactivated agents can remain referenced by existing leads and visits
- Lead deletion is hard delete, while agent deletion is soft delete
- No schema-level index declarations are present beyond the unique email constraint
