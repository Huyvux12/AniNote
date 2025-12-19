import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Header,
  AnimeCard,
  AnimeForm,
  StatusFilter,
  TypeFilter,
  SettingsModal,
} from './components';
import {
  GistService,
  saveToLocalStorage,
  loadFromLocalStorage,
  saveSettings,
  loadSettings,
  clearAllData,
} from './services/gistService';
import { AnimeNote, GistData, Settings, FilterStatus, FilterType } from './types';
import { Frown, Sparkles } from 'lucide-react';

const DEFAULT_SETTINGS: Settings = {
  githubToken: '',
  gistId: '',
  autoSync: true,
};

function App() {
  // State
  const [notes, setNotes] = useState<AnimeNote[]>([]);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<FilterType>('all');
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
  const [showForm, setShowForm] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [editingNote, setEditingNote] = useState<AnimeNote | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [lastSyncTime, setLastSyncTime] = useState<string | null>(null);

  // Load data on mount
  useEffect(() => {
    const savedSettings = loadSettings();
    if (savedSettings) {
      setSettings(savedSettings);
    }

    const localData = loadFromLocalStorage();
    if (localData) {
      setNotes(localData.notes);
      setLastSyncTime(localData.lastSync);
    }
  }, []);

  // Online/Offline detection
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Sync with Gist
  const syncWithGist = useCallback(async () => {
    if (!settings.githubToken) return;

    setIsSyncing(true);
    try {
      const gistService = new GistService(settings);
      if (settings.gistId) {
        gistService.setGistId(settings.gistId);
      }

      const remoteData = await gistService.fetchData();
      if (remoteData) {
        // Merge strategy: remote wins for now (can be improved)
        setNotes(remoteData.notes);
        setLastSyncTime(remoteData.lastSync);
        saveToLocalStorage(remoteData);

        // Update gistId if it was auto-created
        const newGistId = gistService.getGistId();
        if (newGistId && newGistId !== settings.gistId) {
          const updatedSettings = { ...settings, gistId: newGistId };
          setSettings(updatedSettings);
          saveSettings(updatedSettings);
        }
      }
    } catch (error) {
      console.error('Sync failed:', error);
    }
    setIsSyncing(false);
  }, [settings]);

  // Save to Gist
  const saveToGist = useCallback(
    async (updatedNotes: AnimeNote[]) => {
      if (!settings.githubToken || !settings.autoSync) return;

      const gistService = new GistService(settings);
      if (settings.gistId) {
        gistService.setGistId(settings.gistId);
      }

      const data: GistData = {
        version: '1.0.0',
        lastSync: new Date().toISOString(),
        notes: updatedNotes,
      };

      await gistService.saveData(data);
      setLastSyncTime(data.lastSync);

      // Update gistId if it was auto-created
      const newGistId = gistService.getGistId();
      if (newGistId && newGistId !== settings.gistId) {
        const updatedSettings = { ...settings, gistId: newGistId };
        setSettings(updatedSettings);
        saveSettings(updatedSettings);
      }
    },
    [settings]
  );

  // Save note
  const handleSaveNote = useCallback(
    (noteData: Omit<AnimeNote, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }) => {
      const now = new Date().toISOString();
      let updatedNotes: AnimeNote[];

      if (noteData.id) {
        // Edit existing
        updatedNotes = notes.map((n) =>
          n.id === noteData.id
            ? { ...n, ...noteData, updatedAt: now }
            : n
        );
      } else {
        // Add new
        const newNote: AnimeNote = {
          ...noteData,
          id: crypto.randomUUID(),
          createdAt: now,
          updatedAt: now,
        } as AnimeNote;
        updatedNotes = [newNote, ...notes];
      }

      setNotes(updatedNotes);
      saveToLocalStorage({
        version: '1.0.0',
        lastSync: lastSyncTime || now,
        notes: updatedNotes,
      });
      saveToGist(updatedNotes);

      setShowForm(false);
      setEditingNote(null);
    },
    [notes, lastSyncTime, saveToGist]
  );

  // Delete note
  const handleDeleteNote = useCallback(
    (id: string) => {
      if (!confirm('Are you sure you want to delete this entry?')) return;

      const updatedNotes = notes.filter((n) => n.id !== id);
      setNotes(updatedNotes);
      saveToLocalStorage({
        version: '1.0.0',
        lastSync: lastSyncTime || new Date().toISOString(),
        notes: updatedNotes,
      });
      saveToGist(updatedNotes);
    },
    [notes, lastSyncTime, saveToGist]
  );

  // Edit note
  const handleEditNote = useCallback((note: AnimeNote) => {
    setEditingNote(note);
    setShowForm(true);
  }, []);

  // Settings handlers
  const handleSaveSettings = useCallback((newSettings: Settings) => {
    setSettings(newSettings);
    saveSettings(newSettings);
  }, []);

  const handleTestConnection = useCallback(async (): Promise<boolean> => {
    const gistService = new GistService(settings);
    return gistService.validateToken();
  }, [settings]);

  const handleClearData = useCallback(() => {
    if (!confirm('Are you sure you want to clear all local data?')) return;
    clearAllData();
    setNotes([]);
    setSettings(DEFAULT_SETTINGS);
    setLastSyncTime(null);
    setShowSettings(false);
  }, []);

  // Filtered notes
  const filteredNotes = useMemo(() => {
    return notes.filter((note) => {
      // Type filter
      if (filterType !== 'all' && note.type !== filterType) return false;

      // Status filter
      if (filterStatus !== 'all' && note.status !== filterStatus) return false;

      // Search
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        return (
          note.title.toLowerCase().includes(query) ||
          note.review.toLowerCase().includes(query)
        );
      }

      return true;
    });
  }, [notes, filterType, filterStatus, searchQuery]);

  // Counts
  const typeCounts = useMemo(
    () => ({
      all: notes.length,
      anime: notes.filter((n) => n.type === 'anime').length,
      manga: notes.filter((n) => n.type === 'manga').length,
    }),
    [notes]
  );

  const statusCounts = useMemo(() => {
    const filtered = filterType === 'all' ? notes : notes.filter((n) => n.type === filterType);
    return {
      all: filtered.length,
      watching: filtered.filter((n) => n.status === 'watching').length,
      reading: filtered.filter((n) => n.status === 'reading').length,
      completed: filtered.filter((n) => n.status === 'completed').length,
      planned: filtered.filter((n) => n.status === 'planned').length,
      dropped: filtered.filter((n) => n.status === 'dropped').length,
    };
  }, [notes, filterType]);

  return (
    <div className="min-h-screen">
      <Header
        isOnline={isOnline}
        isSyncing={isSyncing}
        hasToken={!!settings.githubToken}
        onSync={syncWithGist}
        onOpenSettings={() => setShowSettings(true)}
        onAddNew={() => {
          setEditingNote(null);
          setShowForm(true);
        }}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Filters */}
        <div className="mb-6 space-y-4">
          <TypeFilter
            currentType={filterType}
            onTypeChange={setFilterType}
            counts={typeCounts}
          />
          <StatusFilter
            currentStatus={filterStatus}
            onStatusChange={setFilterStatus}
            counts={statusCounts}
            contentType={filterType}
          />
        </div>

        {/* Content */}
        {filteredNotes.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredNotes.map((note, index) => (
              <div
                key={note.id}
                className="animate-fade-in"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <AnimeCard
                  note={note}
                  onEdit={handleEditNote}
                  onDelete={handleDeleteNote}
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            {notes.length === 0 ? (
              <>
                <div className="w-20 h-20 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-full flex items-center justify-center mb-4">
                  <Sparkles className="w-10 h-10 text-indigo-500" />
                </div>
                <h3 className="text-xl font-semibold text-gray-800 mb-2">
                  Welcome to AniNote!
                </h3>
                <p className="text-gray-500 max-w-md mb-6">
                  Start tracking your anime and manga journey. Add your first entry to get started!
                </p>
                <button
                  onClick={() => setShowForm(true)}
                  className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-medium hover:shadow-lg hover:shadow-indigo-200 transition-all"
                >
                  Add Your First Entry
                </button>
              </>
            ) : (
              <>
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                  <Frown className="w-10 h-10 text-gray-400" />
                </div>
                <h3 className="text-xl font-semibold text-gray-800 mb-2">
                  No results found
                </h3>
                <p className="text-gray-500">
                  Try adjusting your filters or search query
                </p>
              </>
            )}
          </div>
        )}

        {/* Sync Status */}
        {lastSyncTime && (
          <div className="mt-8 text-center text-sm text-gray-400">
            Last synced: {new Date(lastSyncTime).toLocaleString()}
          </div>
        )}
      </main>

      {/* Modals */}
      {showForm && (
        <AnimeForm
          note={editingNote}
          onSave={handleSaveNote}
          onClose={() => {
            setShowForm(false);
            setEditingNote(null);
          }}
        />
      )}

      {showSettings && (
        <SettingsModal
          settings={settings}
          onSave={handleSaveSettings}
          onClose={() => setShowSettings(false)}
          onClearData={handleClearData}
          onTestConnection={handleTestConnection}
        />
      )}
    </div>
  );
}

export default App;
