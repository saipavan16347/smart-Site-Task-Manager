import { useState, useEffect } from 'react';
import { Task, TaskFilters, TaskStats } from './types/task';
import { taskApi } from './services/api';
import { SummaryCards } from './components/SummaryCards';
import { FilterBar } from './components/FilterBar';
import { TaskCard } from './components/TaskCard';
import { TaskForm, TaskFormData } from './components/TaskForm';
import { Plus, RefreshCw } from 'lucide-react';

function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [stats, setStats] = useState<TaskStats>({ pending: 0, in_progress: 0, completed: 0, total: 0 });
  const [filters, setFilters] = useState<TaskFilters>({});
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadTasks();
  }, [filters]);

  const loadTasks = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const { tasks: fetchedTasks } = await taskApi.getTasks(filters);
      setTasks(fetchedTasks);
      calculateStats(fetchedTasks);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load tasks');
    } finally {
      setIsLoading(false);
    }
  };

  const calculateStats = (taskList: Task[]) => {
    const stats = {
      pending: taskList.filter(t => t.status === 'pending').length,
      in_progress: taskList.filter(t => t.status === 'in_progress').length,
      completed: taskList.filter(t => t.status === 'completed').length,
      total: taskList.length,
    };
    setStats(stats);
  };

  const handleCreateTask = async (data: TaskFormData) => {
    try {
      const newTask = await taskApi.createTask({
        title: data.title,
        description: data.description,
        assigned_to: data.assigned_to,
        due_date: data.due_date,
      });
      setTasks([newTask, ...tasks]);
      calculateStats([newTask, ...tasks]);
      setIsFormOpen(false);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to create task');
    }
  };

  const handleUpdateTask = async (data: TaskFormData) => {
    if (!editingTask) return;

    try {
      const updated = await taskApi.updateTask(editingTask.id, {
        title: data.title,
        description: data.description,
        assigned_to: data.assigned_to || null,
        due_date: data.due_date || null,
        category: data.category as Task['category'],
        priority: data.priority as Task['priority'],
        status: data.status as Task['status'],
      });

      const updatedTasks = tasks.map(t => t.id === updated.id ? updated : t);
      setTasks(updatedTasks);
      calculateStats(updatedTasks);
      setEditingTask(null);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to update task');
    }
  };

  const handleDeleteTask = async (id: string) => {
    if (!confirm('Are you sure you want to delete this task?')) return;

    try {
      await taskApi.deleteTask(id);
      const updatedTasks = tasks.filter(t => t.id !== id);
      setTasks(updatedTasks);
      calculateStats(updatedTasks);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to delete task');
    }
  };

  const handleStatusChange = async (id: string, status: Task['status']) => {
    try {
      const updated = await taskApi.updateTask(id, { status });
      const updatedTasks = tasks.map(t => t.id === updated.id ? updated : t);
      setTasks(updatedTasks);
      calculateStats(updatedTasks);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to update status');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">Smart Task Manager</h1>
            <p className="text-gray-600 mt-1">Intelligent task classification and management</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={loadTasks}
              disabled={isLoading}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <button
              onClick={() => setIsFormOpen(true)}
              className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-md"
            >
              <Plus className="w-5 h-5" />
              New Task
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        <SummaryCards stats={stats} />
        <FilterBar filters={filters} onFilterChange={setFilters} />

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <RefreshCw className="w-8 h-8 animate-spin text-blue-600" />
          </div>
        ) : tasks.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <p className="text-gray-500 text-lg">No tasks found. Create your first task to get started!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tasks.map(task => (
              <TaskCard
                key={task.id}
                task={task}
                onDelete={handleDeleteTask}
                onEdit={setEditingTask}
                onStatusChange={handleStatusChange}
              />
            ))}
          </div>
        )}

        {isFormOpen && (
          <TaskForm
            onSubmit={handleCreateTask}
            onClose={() => setIsFormOpen(false)}
          />
        )}

        {editingTask && (
          <TaskForm
            task={editingTask}
            onSubmit={handleUpdateTask}
            onClose={() => setEditingTask(null)}
          />
        )}
      </div>
    </div>
  );
}

export default App;
