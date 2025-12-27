export const CATEGORY_COLORS = {
  scheduling: 'bg-blue-100 text-blue-800 border-blue-200',
  finance: 'bg-green-100 text-green-800 border-green-200',
  technical: 'bg-orange-100 text-orange-800 border-orange-200',
  safety: 'bg-red-100 text-red-800 border-red-200',
  general: 'bg-gray-100 text-gray-800 border-gray-200',
};

export const PRIORITY_COLORS = {
  high: 'bg-red-500 text-white',
  medium: 'bg-yellow-500 text-white',
  low: 'bg-green-500 text-white',
};

export const STATUS_COLORS = {
  pending: 'bg-gray-200 text-gray-700',
  in_progress: 'bg-blue-200 text-blue-700',
  completed: 'bg-green-200 text-green-700',
};

export const CATEGORIES = ['scheduling', 'finance', 'technical', 'safety', 'general'] as const;
export const PRIORITIES = ['high', 'medium', 'low'] as const;
export const STATUSES = ['pending', 'in_progress', 'completed'] as const;
