import { BookOpen, Tv } from 'lucide-react';
import { FilterType } from '../types';

interface TypeFilterProps {
  currentType: FilterType;
  onTypeChange: (type: FilterType) => void;
  counts: { all: number; anime: number; manga: number };
}

export function TypeFilter({ currentType, onTypeChange, counts }: TypeFilterProps) {
  const types: { value: FilterType; label: string; icon?: React.ReactNode }[] = [
    { value: 'all', label: 'All' },
    { value: 'anime', label: 'Anime', icon: <Tv size={16} /> },
    { value: 'manga', label: 'Manga', icon: <BookOpen size={16} /> },
  ];

  return (
    <div className="flex gap-2 flex-wrap">
      {types.map((type) => (
        <button
          key={type.value}
          onClick={() => onTypeChange(type.value)}
          className={`px-4 py-2 rounded-full text-sm font-medium transition-all flex items-center gap-2 ${
            currentType === type.value
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200'
              : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
          }`}
        >
          {type.icon}
          {type.label}
          <span
            className={`ml-1 px-2 py-0.5 rounded-full text-xs ${
              currentType === type.value
                ? 'bg-white/20 text-white'
                : 'bg-gray-100 text-gray-500'
            }`}
          >
            {counts[type.value]}
          </span>
        </button>
      ))}
    </div>
  );
}
