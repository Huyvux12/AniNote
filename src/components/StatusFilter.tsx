import { FilterStatus } from '../types';

interface StatusFilterProps {
  currentStatus: FilterStatus;
  onStatusChange: (status: FilterStatus) => void;
  counts: Record<FilterStatus, number>;
  contentType: 'anime' | 'manga' | 'all';
}

export function StatusFilter({
  currentStatus,
  onStatusChange,
  counts,
  contentType,
}: StatusFilterProps) {
  const getStatusLabel = (status: FilterStatus): string => {
    if (status === 'all') return 'All';
    if (status === 'watching') return contentType === 'manga' ? 'Reading' : 'Watching';
    if (status === 'reading') return 'Reading';
    if (status === 'completed') return 'Completed';
    if (status === 'planned') return 'Planned';
    if (status === 'dropped') return 'Dropped';
    return status;
  };

  const statuses: FilterStatus[] = ['all', 'watching', 'completed', 'planned', 'dropped'];

  return (
    <div className="flex gap-2 flex-wrap">
      {statuses.map((status) => (
        <button
          key={status}
          onClick={() => onStatusChange(status)}
          className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
            currentStatus === status
              ? 'bg-indigo-100 text-indigo-700 ring-1 ring-indigo-300'
              : 'bg-white text-gray-500 hover:bg-gray-50 border border-gray-200'
          }`}
        >
          {getStatusLabel(status)}
          <span className="ml-1.5 text-xs opacity-70">({counts[status] || 0})</span>
        </button>
      ))}
    </div>
  );
}
