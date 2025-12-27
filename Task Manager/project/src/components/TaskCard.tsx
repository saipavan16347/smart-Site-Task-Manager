import { Task } from '../types/task';
import { CATEGORY_COLORS, PRIORITY_COLORS, STATUS_COLORS } from '../utils/constants';
import { Calendar, User, Trash2, Edit, CheckCircle } from 'lucide-react';

interface TaskCardProps {
  task: Task;
  onDelete: (id: string) => void;
  onEdit: (task: Task) => void;
  onStatusChange: (id: string, status: Task['status']) => void;
}

export function TaskCard({ task, onDelete, onEdit, onStatusChange }: TaskCardProps) {
  const nextStatus: Record<Task['status'], Task['status']> = {
    pending: 'in_progress',
    in_progress: 'completed',
    completed: 'completed',
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-5 hover:shadow-lg transition-shadow border border-gray-200">
      <div className="flex items-start justify-between mb-3">
        <h3 className="text-lg font-semibold text-gray-900 flex-1">{task.title}</h3>
        <div className="flex gap-2">
          <button
            onClick={() => onEdit(task)}
            className="text-blue-600 hover:text-blue-800 transition-colors"
            title="Edit task"
          >
            <Edit className="w-4 h-4" />
          </button>
          <button
            onClick={() => onDelete(task.id)}
            className="text-red-600 hover:text-red-800 transition-colors"
            title="Delete task"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <p className="text-gray-600 text-sm mb-4 line-clamp-2">{task.description}</p>

      <div className="flex flex-wrap gap-2 mb-4">
        <span className={`px-3 py-1 rounded-full text-xs font-medium border ${CATEGORY_COLORS[task.category]}`}>
          {task.category}
        </span>
        <span className={`px-3 py-1 rounded-full text-xs font-medium ${PRIORITY_COLORS[task.priority]}`}>
          {task.priority}
        </span>
        <span className={`px-3 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[task.status]}`}>
          {task.status.replace('_', ' ')}
        </span>
      </div>

      <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
        {task.due_date && (
          <div className="flex items-center gap-1">
            <Calendar className="w-4 h-4" />
            <span>{new Date(task.due_date).toLocaleDateString()}</span>
          </div>
        )}
        {task.assigned_to && (
          <div className="flex items-center gap-1">
            <User className="w-4 h-4" />
            <span>{task.assigned_to}</span>
          </div>
        )}
      </div>

      {task.suggested_actions.length > 0 && (
        <div className="mb-4">
          <p className="text-xs font-semibold text-gray-700 mb-2">Suggested Actions:</p>
          <div className="flex flex-wrap gap-1">
            {task.suggested_actions.map((action, idx) => (
              <span key={idx} className="text-xs bg-gray-50 text-gray-600 px-2 py-1 rounded border border-gray-200">
                {action}
              </span>
            ))}
          </div>
        </div>
      )}

      {task.status !== 'completed' && (
        <button
          onClick={() => onStatusChange(task.id, nextStatus[task.status])}
          className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg transition-colors text-sm font-medium"
        >
          <CheckCircle className="w-4 h-4" />
          Mark as {nextStatus[task.status].replace('_', ' ')}
        </button>
      )}
    </div>
  );
}
