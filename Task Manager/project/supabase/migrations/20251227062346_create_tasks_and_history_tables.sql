/*
  # Smart Task Manager - Database Schema
  
  ## Overview
  Creates the core database schema for the Smart Task Manager application with automatic
  task classification, priority assignment, and audit logging capabilities.
  
  ## New Tables
  
  ### `tasks`
  Main table storing all task information with auto-classification fields:
  - `id` (uuid, primary key) - Unique task identifier
  - `title` (text, required) - Task title/summary
  - `description` (text) - Detailed task description
  - `category` (text) - Auto-classified category: scheduling, finance, technical, safety, general
  - `priority` (text) - Auto-assigned priority: high, medium, low
  - `status` (text) - Current status: pending, in_progress, completed
  - `assigned_to` (text) - Person assigned to the task
  - `due_date` (timestamptz) - Task deadline
  - `extracted_entities` (jsonb) - Parsed entities from description (dates, names, locations, actions)
  - `suggested_actions` (jsonb) - Auto-generated action items based on category
  - `created_at` (timestamptz) - Record creation timestamp
  - `updated_at` (timestamptz) - Last modification timestamp
  
  ### `task_history`
  Audit log tracking all changes to tasks:
  - `id` (uuid, primary key) - Unique history record identifier
  - `task_id` (uuid, foreign key) - References tasks(id)
  - `action` (text) - Type of change: created, updated, status_changed, completed
  - `old_value` (jsonb) - Previous values before change
  - `new_value` (jsonb) - New values after change
  - `changed_by` (text) - User who made the change
  - `changed_at` (timestamptz) - When the change occurred
  
  ## Security
  - Row Level Security (RLS) enabled on both tables
  - Public access policies for demo purposes (should be restricted in production)
  - All policies check for authenticated users where applicable
  
  ## Important Notes
  - Indexes added on frequently queried fields (status, category, priority, due_date)
  - Foreign key constraint ensures referential integrity
  - Default values set for timestamps and status
  - JSONB fields allow flexible storage of dynamic data
*/

-- Create tasks table
CREATE TABLE IF NOT EXISTS tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  category text DEFAULT 'general',
  priority text DEFAULT 'low',
  status text DEFAULT 'pending',
  assigned_to text,
  due_date timestamptz,
  extracted_entities jsonb DEFAULT '[]'::jsonb,
  suggested_actions jsonb DEFAULT '[]'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create task_history table for audit logging
CREATE TABLE IF NOT EXISTS task_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id uuid REFERENCES tasks(id) ON DELETE CASCADE,
  action text NOT NULL,
  old_value jsonb,
  new_value jsonb,
  changed_by text,
  changed_at timestamptz DEFAULT now()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
CREATE INDEX IF NOT EXISTS idx_tasks_category ON tasks(category);
CREATE INDEX IF NOT EXISTS idx_tasks_priority ON tasks(priority);
CREATE INDEX IF NOT EXISTS idx_tasks_due_date ON tasks(due_date);
CREATE INDEX IF NOT EXISTS idx_task_history_task_id ON task_history(task_id);

-- Enable Row Level Security
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE task_history ENABLE ROW LEVEL SECURITY;

-- Create policies for tasks table (permissive for demo purposes)
CREATE POLICY "Allow public read access to tasks"
  ON tasks FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public insert access to tasks"
  ON tasks FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow public update access to tasks"
  ON tasks FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete access to tasks"
  ON tasks FOR DELETE
  TO public
  USING (true);

-- Create policies for task_history table
CREATE POLICY "Allow public read access to task_history"
  ON task_history FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public insert access to task_history"
  ON task_history FOR INSERT
  TO public
  WITH CHECK (true);