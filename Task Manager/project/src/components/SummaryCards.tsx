import { TaskStats } from '../types/task';
import { CheckCircle, Clock, ListTodo } from 'lucide-react';

interface SummaryCardsProps {
  stats: TaskStats;
}

export function SummaryCards({ stats }: SummaryCardsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      <div className="bg-white rounded-lg shadow p-6 border-l-4 border-gray-500">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">Pending</p>
            <p className="text-3xl font-bold text-gray-900">{stats.pending}</p>
          </div>
          <Clock className="w-12 h-12 text-gray-400" />
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6 border-l-4 border-blue-500">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">In Progress</p>
            <p className="text-3xl font-bold text-blue-900">{stats.in_progress}</p>
          </div>
          <ListTodo className="w-12 h-12 text-blue-400" />
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6 border-l-4 border-green-500">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">Completed</p>
            <p className="text-3xl font-bold text-green-900">{stats.completed}</p>
          </div>
          <CheckCircle className="w-12 h-12 text-green-400" />
        </div>
      </div>
    </div>
  );
}
