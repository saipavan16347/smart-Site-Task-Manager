export interface Task {
  id: string;
  title: string;
  description: string;
  category: 'scheduling' | 'finance' | 'technical' | 'safety' | 'general';
  priority: 'high' | 'medium' | 'low';
  status: 'pending' | 'in_progress' | 'completed';
  assigned_to: string | null;
  due_date: string | null;
  extracted_entities: {
    dates: string[];
    people: string[];
    locations: string[];
    actions: string[];
  };
  suggested_actions: string[];
  created_at: string;
  updated_at: string;
}

export interface TaskHistory {
  id: string;
  task_id: string;
  action: string;
  old_value: any;
  new_value: any;
  changed_by: string;
  changed_at: string;
}

export interface TaskWithHistory extends Task {
  history: TaskHistory[];
}

export interface TaskFilters {
  status?: string;
  category?: string;
  priority?: string;
  search?: string;
}

export interface TaskStats {
  pending: number;
  in_progress: number;
  completed: number;
  total: number;
}
