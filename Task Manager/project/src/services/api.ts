import { Task, TaskWithHistory, TaskFilters } from '../types/task';

const API_URL = import.meta.env.VITE_SUPABASE_URL;
const ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

const getHeaders = () => ({
  'Authorization': `Bearer ${ANON_KEY}`,
  'Content-Type': 'application/json',
  'Apikey': ANON_KEY,
});

export const taskApi = {
  async createTask(taskData: {
    title: string;
    description: string;
    assigned_to?: string;
    due_date?: string;
  }): Promise<Task> {
    const response = await fetch(`${API_URL}/functions/v1/tasks`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(taskData),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to create task');
    }

    return response.json();
  },

  async getTasks(filters?: TaskFilters): Promise<{ tasks: Task[]; total: number }> {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    if (filters?.category) params.append('category', filters.category);
    if (filters?.priority) params.append('priority', filters.priority);
    if (filters?.search) params.append('search', filters.search);

    const response = await fetch(
      `${API_URL}/functions/v1/tasks?${params.toString()}`,
      {
        headers: getHeaders(),
      }
    );

    if (!response.ok) {
      throw new Error('Failed to fetch tasks');
    }

    return response.json();
  },

  async getTask(id: string): Promise<TaskWithHistory> {
    const response = await fetch(`${API_URL}/functions/v1/tasks/${id}`, {
      headers: getHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to fetch task');
    }

    return response.json();
  },

  async updateTask(id: string, updates: Partial<Task>): Promise<Task> {
    const response = await fetch(`${API_URL}/functions/v1/tasks/${id}`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify(updates),
    });

    if (!response.ok) {
      throw new Error('Failed to update task');
    }

    return response.json();
  },

  async deleteTask(id: string): Promise<void> {
    const response = await fetch(`${API_URL}/functions/v1/tasks/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to delete task');
    }
  },
};
