import { useState } from 'react';
import { X, Key, Github, AlertCircle, CheckCircle, ExternalLink, Trash2 } from 'lucide-react';
import { Settings } from '../types';

interface SettingsModalProps {
  settings: Settings;
  onSave: (settings: Settings) => void;
  onClose: () => void;
  onClearData: () => void;
  onTestConnection: () => Promise<boolean>;
}

export function SettingsModal({
  settings,
  onSave,
  onClose,
  onClearData,
  onTestConnection,
}: SettingsModalProps) {
  const [formData, setFormData] = useState(settings);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<'success' | 'error' | null>(null);

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);
    const result = await onTestConnection();
    setTestResult(result ? 'success' : 'error');
    setTesting(false);
  };

  const handleSave = () => {
    onSave(formData);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto animate-slide-in">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-900">Settings</h2>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* GitHub Token */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <div className="flex items-center gap-2">
                <Key className="w-4 h-4" />
                GitHub Personal Access Token
              </div>
            </label>
            <input
              type="password"
              value={formData.githubToken}
              onChange={(e) => setFormData({ ...formData, githubToken: e.target.value })}
              placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all font-mono text-sm"
            />
            <div className="mt-2 flex items-center justify-between">
              <a
                href="https://github.com/settings/tokens/new?scopes=gist&description=AniNote"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
              >
                <Github className="w-4 h-4" />
                Create a token (gist scope only)
                <ExternalLink className="w-3 h-3" />
              </a>
              <button
                onClick={handleTest}
                disabled={!formData.githubToken || testing}
                className="text-sm text-gray-600 hover:text-gray-800 disabled:opacity-50"
              >
                {testing ? 'Testing...' : 'Test Connection'}
              </button>
            </div>
            {testResult && (
              <div
                className={`mt-2 flex items-center gap-2 text-sm ${
                  testResult === 'success' ? 'text-green-600' : 'text-red-600'
                }`}
              >
                {testResult === 'success' ? (
                  <>
                    <CheckCircle className="w-4 h-4" />
                    Connection successful!
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-4 h-4" />
                    Invalid token or connection failed
                  </>
                )}
              </div>
            )}
          </div>

          {/* Gist ID */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Gist ID (Optional)
            </label>
            <input
              type="text"
              value={formData.gistId}
              onChange={(e) => setFormData({ ...formData, gistId: e.target.value })}
              placeholder="Leave empty to auto-create"
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all font-mono text-sm"
            />
            <p className="mt-1 text-xs text-gray-500">
              If you have an existing AniNote gist, paste the ID here. Otherwise, a new one will be created.
            </p>
          </div>

          {/* Auto Sync */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
            <div>
              <h4 className="font-medium text-gray-900">Auto Sync</h4>
              <p className="text-sm text-gray-500">Sync automatically when adding/editing</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={formData.autoSync}
                onChange={(e) => setFormData({ ...formData, autoSync: e.target.checked })}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
            </label>
          </div>

          {/* Danger Zone */}
          <div className="border border-red-200 rounded-xl p-4">
            <h4 className="font-medium text-red-700 mb-2">Danger Zone</h4>
            <p className="text-sm text-gray-600 mb-3">
              Clear all local data. This will not delete your Gist data.
            </p>
            <button
              onClick={onClearData}
              className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition-colors text-sm font-medium"
            >
              <Trash2 className="w-4 h-4" />
              Clear Local Data
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="flex gap-3 p-6 border-t border-gray-100">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-3 border border-gray-200 text-gray-700 rounded-xl font-medium hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="flex-1 px-4 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-medium hover:shadow-lg hover:shadow-indigo-200 transition-all"
          >
            Save Settings
          </button>
        </div>
      </div>
    </div>
  );
}
