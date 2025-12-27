# Smart Task Manager

A modern, intelligent task management application that automatically classifies and organizes tasks based on content analysis. Built for the Backend + Flutter Hybrid Developer Assessment.

## Project Overview

Smart Task Manager is a full-stack application that helps users manage tasks efficiently through automatic classification. When a user creates a task, the system analyzes the title and description to:
- Detect the category (scheduling, finance, technical, safety, or general)
- Assign priority level (high, medium, or low)
- Extract entities (dates, people, locations, action verbs)
- Suggest relevant actions based on the task category

### Example

**User Input:**
> "Schedule urgent meeting with team today about budget allocation"

**System Output:**
- Category: Scheduling
- Priority: High
- Extracted Entities: "today", "team", "budget"
- Suggested Actions: Block calendar, Send invite, Prepare agenda, Set reminder

## Tech Stack

### Backend
- **Database**: Supabase (PostgreSQL)
- **API**: Supabase Edge Functions (Deno runtime)
- **Classification Logic**: Custom keyword-based algorithm with entity extraction

### Frontend
- **Framework**: React 18 with TypeScript
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Build Tool**: Vite
- **State Management**: React Hooks

### Testing
- Unit tests for classification logic using TypeScript
- 5 test cases covering all categories and priority levels

## Database Schema

### Tables

#### `tasks`
Main table storing all task information:

| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key |
| title | text | Task title (required) |
| description | text | Task description |
| category | text | Auto-classified category |
| priority | text | Auto-assigned priority |
| status | text | Current status (pending, in_progress, completed) |
| assigned_to | text | Person assigned to task |
| due_date | timestamptz | Task deadline |
| extracted_entities | jsonb | Parsed entities (dates, people, locations, actions) |
| suggested_actions | jsonb | Auto-generated action items |
| created_at | timestamptz | Creation timestamp |
| updated_at | timestamptz | Last update timestamp |

#### `task_history`
Audit log tracking all task changes:

| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key |
| task_id | uuid | Foreign key to tasks table |
| action | text | Type of change (created, updated, status_changed, completed) |
| old_value | jsonb | Previous values |
| new_value | jsonb | New values |
| changed_by | text | User who made the change |
| changed_at | timestamptz | Change timestamp |

### Indexes
- `idx_tasks_status` on tasks(status)
- `idx_tasks_category` on tasks(category)
- `idx_tasks_priority` on tasks(priority)
- `idx_tasks_due_date` on tasks(due_date)
- `idx_task_history_task_id` on task_history(task_id)

### Security
Row Level Security (RLS) enabled on all tables with public access policies for demo purposes.

## API Documentation

All endpoints are available through Supabase Edge Functions.

Base URL: `{SUPABASE_URL}/functions/v1/tasks`

### 1. Create Task

**Endpoint:** `POST /api/tasks`

**Request Body:**
```json
{
  "title": "Schedule urgent meeting with team",
  "description": "Need to discuss budget allocation today",
  "assigned_to": "John Doe",
  "due_date": "2024-12-31"
}
```

**Response:** (201 Created)
```json
{
  "id": "uuid",
  "title": "Schedule urgent meeting with team",
  "description": "Need to discuss budget allocation today",
  "category": "scheduling",
  "priority": "high",
  "status": "pending",
  "assigned_to": "John Doe",
  "due_date": "2024-12-31T00:00:00Z",
  "extracted_entities": {
    "dates": ["today"],
    "people": ["team"],
    "locations": [],
    "actions": ["schedule", "discuss"]
  },
  "suggested_actions": [
    "Block calendar",
    "Send invite",
    "Prepare agenda",
    "Set reminder"
  ],
  "created_at": "2024-12-27T10:00:00Z",
  "updated_at": "2024-12-27T10:00:00Z"
}
```

### 2. List Tasks

**Endpoint:** `GET /api/tasks`

**Query Parameters:**
- `status` - Filter by status (pending, in_progress, completed)
- `category` - Filter by category (scheduling, finance, technical, safety, general)
- `priority` - Filter by priority (high, medium, low)
- `search` - Search in title and description
- `limit` - Number of results (default: 50)
- `offset` - Pagination offset (default: 0)

**Response:** (200 OK)
```json
{
  "tasks": [
    { /* task object */ }
  ],
  "total": 10
}
```

### 3. Get Task Details

**Endpoint:** `GET /api/tasks/{id}`

**Response:** (200 OK)
```json
{
  "id": "uuid",
  "title": "...",
  "description": "...",
  "category": "scheduling",
  "priority": "high",
  "status": "pending",
  "assigned_to": "John Doe",
  "due_date": "2024-12-31T00:00:00Z",
  "extracted_entities": { /* ... */ },
  "suggested_actions": [ /* ... */ ],
  "created_at": "2024-12-27T10:00:00Z",
  "updated_at": "2024-12-27T10:00:00Z",
  "history": [
    {
      "id": "uuid",
      "task_id": "uuid",
      "action": "created",
      "old_value": null,
      "new_value": { /* task data */ },
      "changed_by": "John Doe",
      "changed_at": "2024-12-27T10:00:00Z"
    }
  ]
}
```

### 4. Update Task

**Endpoint:** `PATCH /api/tasks/{id}`

**Request Body:**
```json
{
  "status": "in_progress",
  "priority": "medium",
  "assigned_to": "Jane Smith"
}
```

**Response:** (200 OK)
Returns updated task object.

### 5. Delete Task

**Endpoint:** `DELETE /api/tasks/{id}`

**Response:** (200 OK)
```json
{
  "success": true
}
```

## Classification Logic

### Category Detection

The system uses keyword matching to determine task categories:

- **Scheduling**: meeting, schedule, call, appointment, deadline, calendar
- **Finance**: payment, invoice, bill, budget, cost, expense, pay, money
- **Technical**: bug, fix, error, install, repair, maintain, update, code
- **Safety**: safety, hazard, inspection, compliance, ppe, incident
- **General**: Default category when no keywords match

### Priority Assignment

Priority is determined by urgency indicators:

- **High**: urgent, asap, immediately, today, critical, emergency
- **Medium**: soon, this week, important
- **Low**: Default priority when no urgency keywords found

### Entity Extraction

The system extracts:
- **Dates**: Today, tomorrow, day names, date formats (MM/DD/YYYY), month names
- **People**: Names after "with", "by", "assign to"
- **Locations**: Location references (future enhancement)
- **Actions**: Common action verbs (schedule, send, prepare, review, etc.)

### Suggested Actions

Based on the detected category, the system suggests relevant actions:

- **Scheduling**: Block calendar, Send invite, Prepare agenda, Set reminder
- **Finance**: Check budget, Get approval, Generate invoice, Update records
- **Technical**: Diagnose issue, Check resources, Assign technician, Document fix
- **Safety**: Conduct inspection, File report, Notify supervisor, Update checklist
- **General**: Review details, Assign owner, Set deadline, Track progress

## Setup Instructions

### Prerequisites
- Node.js 18+ and npm
- Supabase account with project created
- Git

### Local Development Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd smart-task-manager
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**

   Create a `.env` file in the root directory:
   ```env
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. **Set up the database**

   The database schema has already been created using Supabase migrations. The tables `tasks` and `task_history` are ready to use.

5. **Deploy Edge Functions**

   The Edge Function for the API is already deployed and accessible at:
   ```
   {SUPABASE_URL}/functions/v1/tasks
   ```

6. **Run the development server**
   ```bash
   npm run dev
   ```

7. **Build for production**
   ```bash
   npm run build
   ```

### Running Tests

Run the classification unit tests:
```bash
npx tsx src/tests/classifier.test.ts
```

All 5 tests should pass:
- Test 1: Scheduling task with high priority
- Test 2: Finance task with medium priority
- Test 3: Technical task with high priority
- Test 4: Safety task
- Test 5: General task with low priority

## Features

### Dashboard
- Summary cards showing task counts by status (Pending, In Progress, Completed)
- Visual statistics at a glance

### Task List
- Grid layout with responsive design
- Color-coded category chips
- Priority badges
- Status indicators
- Due dates and assigned person display
- Suggested actions for each task

### Filters & Search
- Filter by status, category, and priority
- Full-text search across task titles and descriptions
- Real-time filtering

### Task Management
- Create new tasks with automatic classification
- Edit existing tasks with override capability
- Delete tasks with confirmation
- Quick status updates (pending → in progress → completed)
- Due date picker
- Assignee management

### Auto-Classification
- Real-time classification preview before saving
- Category and priority detection
- Entity extraction
- Suggested actions generation

## Architecture Decisions

### Why Supabase?
- Built-in PostgreSQL database with real-time capabilities
- Edge Functions for serverless API deployment
- Row Level Security for data protection
- Easy to scale and manage
- Free tier suitable for demo and development

### Why Edge Functions over Express/Fastify?
- Serverless architecture reduces operational overhead
- Auto-scaling based on traffic
- Lower cost for small to medium workloads
- Built-in CORS handling
- Native Deno runtime with modern JavaScript features

### Why React with TypeScript?
- Type safety prevents runtime errors
- Better IDE support and autocomplete
- Easier refactoring and maintenance
- Industry-standard frontend stack
- Large ecosystem of libraries

### Why Keyword-Based Classification?
- Fast and deterministic
- No external API dependencies
- Works offline
- Easy to test and debug
- Sufficient accuracy for most use cases
- Can be enhanced with ML/AI in future

### State Management Choice
- Used React hooks for simplicity
- No need for Redux/MobX for this scale
- Easier to understand and maintain
- Less boilerplate code

## What I'd Improve

Given more time, I would enhance the application with:

### 1. Advanced Classification
- Integrate OpenAI/Claude API for natural language understanding
- Machine learning model trained on task data
- Multi-label classification (tasks can belong to multiple categories)
- Confidence scores for classifications

### 2. Enhanced Features
- Real-time collaboration using Supabase subscriptions
- Task dependencies and subtasks
- Recurring tasks
- File attachments
- Task comments and activity feed
- Email notifications
- Calendar integration

### 3. Better Analytics
- Task completion trends
- Team performance metrics
- Category distribution charts
- Time tracking
- Burndown charts

### 4. Mobile Experience
- Progressive Web App (PWA) support
- Offline mode with sync
- Push notifications
- Native mobile app (Flutter or React Native)

### 5. User Management
- Authentication (email/password, OAuth)
- User roles and permissions
- Team/workspace support
- Profile management

### 6. Testing & Quality
- E2E tests with Playwright or Cypress
- Integration tests for API endpoints
- Component tests with React Testing Library
- Performance monitoring
- Error tracking (Sentry)

### 7. DevOps
- CI/CD pipeline
- Automated deployments
- Database migration management
- Environment-specific configs
- Monitoring and logging

### 8. Accessibility
- ARIA labels and roles
- Keyboard navigation
- Screen reader support
- High contrast mode
- Internationalization (i18n)

## Performance Considerations

- Implemented pagination for large task lists
- Database indexes on frequently queried columns
- Optimized React re-renders with proper hooks
- Lazy loading for modal components
- Debounced search input

## Security Best Practices

- Row Level Security (RLS) enabled on all tables
- Environment variables for sensitive data
- Input validation on both frontend and backend
- CORS properly configured
- No sensitive data in client-side code

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## License

This project is created for assessment purposes.

## Contact

For questions or feedback, please contact the repository owner.
