# Quick Start Guide

Get the Smart Task Manager running in 5 minutes!

## Prerequisites

- Node.js 18+ installed
- Supabase account (free tier works fine)

## Step 1: Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to Project Settings > API
3. Copy your project URL and anon/public key

## Step 2: Configure Environment

Create a `.env` file in the project root:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

## Step 3: Install Dependencies

```bash
npm install
```

## Step 4: Database Setup

The database schema is already created! The tables `tasks` and `task_history` are ready to use with all necessary indexes and RLS policies.

## Step 5: Verify Edge Function

The Edge Function is already deployed at:
```
{SUPABASE_URL}/functions/v1/tasks
```

You can test it's working by running the app.

## Step 6: Start Development Server

```bash
npm run dev
```

Open http://localhost:5173 in your browser.

## Step 7: Create Your First Task

1. Click "New Task" button
2. Enter:
   - Title: "Schedule urgent meeting with team today"
   - Description: "Discuss budget allocation and project timeline"
   - Assigned to: "Your Name"
   - Due date: Today's date

3. Click "Create Task"

4. Watch the auto-classification magic happen!
   - Category: Scheduling
   - Priority: High
   - Suggested Actions: Block calendar, Send invite, etc.

## Testing the Classification

Run the unit tests:

```bash
npx tsx src/tests/classifier.test.ts
```

All 5 tests should pass!

## Build for Production

```bash
npm run build
```

The production build will be in the `dist/` directory.

## Common Issues

### "Failed to fetch tasks"
- Check your `.env` file has the correct Supabase URL and anon key
- Verify your Supabase project is active
- Check browser console for specific error messages

### Edge Function not working
- The Edge Function is already deployed
- Make sure your Supabase project URL is correct in `.env`
- Check the Supabase dashboard > Edge Functions section

### Database tables not found
- The migrations have been applied and tables exist
- Check Supabase dashboard > Table Editor to see the `tasks` and `task_history` tables

## What's Included

- **Database**: 2 tables with indexes and RLS
- **API**: 5 REST endpoints (Create, Read, Update, Delete, List)
- **Frontend**: Full-featured React dashboard
- **Tests**: 5 unit tests for classification logic
- **Documentation**: Comprehensive README

## Next Steps

1. Try creating tasks with different keywords to see classification in action
2. Use filters to organize tasks by status, category, or priority
3. Test the search functionality
4. Update task statuses and see the history tracking

## Need Help?

Check the main README.md for detailed documentation including:
- Complete API documentation
- Database schema details
- Classification logic explanation
- Architecture decisions

Enjoy managing your tasks intelligently!
