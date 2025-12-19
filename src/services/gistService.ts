import { GistData, GistResponse, Settings } from '../types';

const GIST_FILENAME = 'aninote-data.json';
const GITHUB_API = 'https://api.github.com';

const DEFAULT_DATA: GistData = {
  version: '1.0.0',
  lastSync: new Date().toISOString(),
  notes: [],
};

export class GistService {
  private token: string;
  private gistId: string | null;

  constructor(settings: Settings) {
    this.token = settings.githubToken;
    this.gistId = settings.gistId || null;
  }

  private getHeaders(): HeadersInit {
    return {
      Authorization: `Bearer ${this.token}`,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json',
      'X-GitHub-Api-Version': '2022-11-28',
    };
  }

  async validateToken(): Promise<boolean> {
    try {
      const response = await fetch(`${GITHUB_API}/user`, {
        headers: this.getHeaders(),
      });
      return response.ok;
    } catch {
      return false;
    }
  }

  async findExistingGist(): Promise<string | null> {
    try {
      const response = await fetch(`${GITHUB_API}/gists`, {
        headers: this.getHeaders(),
      });

      if (!response.ok) return null;

      const gists: GistResponse[] = await response.json();
      const aninoteGist = gists.find(
        (gist) =>
          gist.description === 'AniNote Data' ||
          Object.keys(gist.files).includes(GIST_FILENAME)
      );

      return aninoteGist?.id || null;
    } catch {
      return null;
    }
  }

  async createGist(data: GistData): Promise<string | null> {
    try {
      const response = await fetch(`${GITHUB_API}/gists`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify({
          description: 'AniNote Data',
          public: false,
          files: {
            [GIST_FILENAME]: {
              content: JSON.stringify(data, null, 2),
            },
          },
        }),
      });

      if (!response.ok) return null;

      const gist: GistResponse = await response.json();
      this.gistId = gist.id;
      return gist.id;
    } catch {
      return null;
    }
  }

  async fetchData(): Promise<GistData | null> {
    if (!this.gistId) {
      // Try to find existing gist
      this.gistId = await this.findExistingGist();
      if (!this.gistId) {
        // Create new gist with default data
        const newGistId = await this.createGist(DEFAULT_DATA);
        if (newGistId) {
          return DEFAULT_DATA;
        }
        return null;
      }
    }

    try {
      const response = await fetch(`${GITHUB_API}/gists/${this.gistId}`, {
        headers: this.getHeaders(),
      });

      if (!response.ok) return null;

      const gist: GistResponse = await response.json();
      const file = gist.files[GIST_FILENAME];

      if (!file) return DEFAULT_DATA;

      return JSON.parse(file.content) as GistData;
    } catch {
      return null;
    }
  }

  async saveData(data: GistData): Promise<boolean> {
    if (!this.gistId) {
      const newGistId = await this.createGist(data);
      return !!newGistId;
    }

    try {
      const response = await fetch(`${GITHUB_API}/gists/${this.gistId}`, {
        method: 'PATCH',
        headers: this.getHeaders(),
        body: JSON.stringify({
          files: {
            [GIST_FILENAME]: {
              content: JSON.stringify(
                { ...data, lastSync: new Date().toISOString() },
                null,
                2
              ),
            },
          },
        }),
      });

      return response.ok;
    } catch {
      return false;
    }
  }

  getGistId(): string | null {
    return this.gistId;
  }

  setGistId(id: string): void {
    this.gistId = id;
  }
}

// Local Storage helpers
const STORAGE_KEY = 'aninote-local-data';
const SETTINGS_KEY = 'aninote-settings';

export const saveToLocalStorage = (data: GistData): void => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

export const loadFromLocalStorage = (): GistData | null => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return null;
  try {
    return JSON.parse(stored) as GistData;
  } catch {
    return null;
  }
};

export const saveSettings = (settings: Settings): void => {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
};

export const loadSettings = (): Settings | null => {
  const stored = localStorage.getItem(SETTINGS_KEY);
  if (!stored) return null;
  try {
    return JSON.parse(stored) as Settings;
  } catch {
    return null;
  }
};

export const clearAllData = (): void => {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(SETTINGS_KEY);
};
