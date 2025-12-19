import { useState, useEffect } from 'react';
import { X, Image, Tv, BookOpen } from 'lucide-react';
import { AnimeNote, ContentType, Status } from '../types';

interface AnimeFormProps {
  note: AnimeNote | null;
  onSave: (note: Omit<AnimeNote, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }) => void;
  onClose: () => void;
}

const defaultFormData = {
  title: '',
  type: 'anime' as ContentType,
  rating: 7,
  status: 'watching' as Status,
  currentProgress: 0,
  totalProgress: null as number | null,
  coverUrl: '',
  review: '',
};

export function AnimeForm({ note, onSave, onClose }: AnimeFormProps) {
  const [formData, setFormData] = useState(defaultFormData);
  const [showImagePreview, setShowImagePreview] = useState(false);

  useEffect(() => {
    if (note) {
      setFormData({
        title: note.title,
        type: note.type,
        rating: note.rating,
        status: note.status,
        currentProgress: note.currentProgress,
        totalProgress: note.totalProgress,
        coverUrl: note.coverUrl,
        review: note.review,
      });
    }
  }, [note]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...formData,
      id: note?.id,
    });
  };

  const isEditing = !!note;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto animate-slide-in">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-900">
            {isEditing ? 'Edit Entry' : 'Add New Entry'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Type Toggle */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setFormData({ ...formData, type: 'anime', status: 'watching' })}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-medium transition-all ${
                  formData.type === 'anime'
                    ? 'bg-indigo-100 text-indigo-700 ring-2 ring-indigo-500'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <Tv className="w-5 h-5" />
                Anime
              </button>
              <button
                type="button"
                onClick={() => setFormData({ ...formData, type: 'manga', status: 'reading' })}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-medium transition-all ${
                  formData.type === 'manga'
                    ? 'bg-purple-100 text-purple-700 ring-2 ring-purple-500'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <BookOpen className="w-5 h-5" />
                Manga
              </button>
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Title *</label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder={formData.type === 'anime' ? 'e.g., Attack on Titan' : 'e.g., One Piece'}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
            />
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as Status })}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all bg-white"
            >
              <option value="watching">{formData.type === 'anime' ? 'Watching' : 'Reading'}</option>
              <option value="completed">Completed</option>
              <option value="planned">Planned</option>
              <option value="dropped">Dropped</option>
            </select>
          </div>

          {/* Rating */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Rating: {formData.rating}/10
            </label>
            <input
              type="range"
              min="1"
              max="10"
              value={formData.rating}
              onChange={(e) => setFormData({ ...formData, rating: parseInt(e.target.value) })}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
            <div className="flex justify-between text-xs text-gray-400 mt-1">
              <span>1</span>
              <span>5</span>
              <span>10</span>
            </div>
          </div>

          {/* Progress */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {formData.type === 'anime' ? 'Episodes Watched' : 'Chapters Read'}
              </label>
              <input
                type="number"
                min="0"
                value={formData.currentProgress}
                onChange={(e) =>
                  setFormData({ ...formData, currentProgress: parseInt(e.target.value) || 0 })
                }
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Total {formData.type === 'anime' ? 'Episodes' : 'Chapters'}
              </label>
              <input
                type="number"
                min="0"
                value={formData.totalProgress || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    totalProgress: e.target.value ? parseInt(e.target.value) : null,
                  })
                }
                placeholder="Unknown"
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
              />
            </div>
          </div>

          {/* Cover URL */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Cover Image URL</label>
            <div className="flex gap-2">
              <input
                type="url"
                value={formData.coverUrl}
                onChange={(e) => setFormData({ ...formData, coverUrl: e.target.value })}
                placeholder="https://example.com/cover.jpg"
                className="flex-1 px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
              />
              {formData.coverUrl && (
                <button
                  type="button"
                  onClick={() => setShowImagePreview(!showImagePreview)}
                  className="px-3 py-3 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
                >
                  <Image className="w-5 h-5 text-gray-500" />
                </button>
              )}
            </div>
            {showImagePreview && formData.coverUrl && (
              <div className="mt-3 p-3 bg-gray-50 rounded-xl">
                <img
                  src={formData.coverUrl}
                  alt="Cover preview"
                  className="max-h-40 mx-auto rounded-lg object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src =
                      'https://via.placeholder.com/128x180?text=Invalid+URL';
                  }}
                />
              </div>
            )}
          </div>

          {/* Review */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Notes / Review</label>
            <textarea
              value={formData.review}
              onChange={(e) => setFormData({ ...formData, review: e.target.value })}
              placeholder="Your thoughts about this..."
              rows={3}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all resize-none"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-3 border border-gray-200 text-gray-700 rounded-xl font-medium hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-medium hover:shadow-lg hover:shadow-indigo-200 transition-all"
            >
              {isEditing ? 'Update' : 'Add Entry'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
