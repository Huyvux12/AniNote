import { Star, Edit2, Trash2, Tv, BookOpen } from 'lucide-react';
import { AnimeNote } from '../types';

interface AnimeCardProps {
  note: AnimeNote;
  onEdit: (note: AnimeNote) => void;
  onDelete: (id: string) => void;
}

const statusColors: Record<string, string> = {
  watching: 'bg-blue-100 text-blue-700',
  reading: 'bg-blue-100 text-blue-700',
  completed: 'bg-green-100 text-green-700',
  planned: 'bg-yellow-100 text-yellow-700',
  dropped: 'bg-red-100 text-red-700',
};

const statusLabels: Record<string, string> = {
  watching: 'Watching',
  reading: 'Reading',
  completed: 'Completed',
  planned: 'Planned',
  dropped: 'Dropped',
};

export function AnimeCard({ note, onEdit, onDelete }: AnimeCardProps) {
  const progressPercent =
    note.totalProgress && note.totalProgress > 0
      ? Math.min((note.currentProgress / note.totalProgress) * 100, 100)
      : 0;

  const displayStatus = note.type === 'manga' && note.status === 'watching' ? 'reading' : note.status;

  return (
    <div className="group bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden card-hover">
      <div className="flex">
        {/* Cover Image */}
        <div className="w-28 sm:w-32 flex-shrink-0 relative">
          {note.coverUrl ? (
            <img
              src={note.coverUrl}
              alt={note.title}
              className="w-full h-full object-cover min-h-[160px]"
              onError={(e) => {
                (e.target as HTMLImageElement).src =
                  'https://via.placeholder.com/128x180?text=No+Image';
              }}
            />
          ) : (
            <div className="w-full h-full min-h-[160px] bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center">
              {note.type === 'anime' ? (
                <Tv className="w-10 h-10 text-indigo-300" />
              ) : (
                <BookOpen className="w-10 h-10 text-purple-300" />
              )}
            </div>
          )}
          {/* Type Badge */}
          <div className="absolute top-2 left-2">
            <span className={`px-2 py-1 rounded-md text-xs font-medium ${
              note.type === 'anime' 
                ? 'bg-indigo-500 text-white' 
                : 'bg-purple-500 text-white'
            }`}>
              {note.type === 'anime' ? 'Anime' : 'Manga'}
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 p-4 flex flex-col justify-between">
          <div>
            {/* Title & Status */}
            <div className="flex items-start justify-between gap-2 mb-2">
              <h3 className="font-semibold text-gray-900 line-clamp-2 leading-tight">
                {note.title}
              </h3>
              <span
                className={`px-2 py-1 rounded-md text-xs font-medium flex-shrink-0 ${statusColors[displayStatus]}`}
              >
                {statusLabels[displayStatus]}
              </span>
            </div>

            {/* Rating */}
            <div className="flex items-center gap-1 mb-2">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-4 h-4 ${
                    i < Math.floor(note.rating / 2)
                      ? 'text-yellow-400 fill-yellow-400'
                      : 'text-gray-200'
                  }`}
                />
              ))}
              <span className="text-sm text-gray-500 ml-1">{note.rating}/10</span>
            </div>

            {/* Progress */}
            <div className="mb-2">
              <div className="flex items-center justify-between text-sm text-gray-600 mb-1">
                <span>
                  {note.type === 'anime' ? 'Episodes' : 'Chapters'}
                </span>
                <span>
                  {note.currentProgress} / {note.totalProgress || '?'}
                </span>
              </div>
              {note.totalProgress && (
                <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-300"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              )}
            </div>

            {/* Review */}
            {note.review && (
              <p className="text-sm text-gray-500 line-clamp-2">{note.review}</p>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2 mt-3 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={() => onEdit(note)}
              className="p-2 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
              title="Edit"
            >
              <Edit2 className="w-4 h-4" />
            </button>
            <button
              onClick={() => onDelete(note.id)}
              className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              title="Delete"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
