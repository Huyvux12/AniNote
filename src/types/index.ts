export type ContentType = 'anime' | 'manga';
export type Status = 'watching' | 'reading' | 'completed' | 'planned' | 'dropped';

export interface AnimeNote {
  id: string;
  title: string;
  type: ContentType;
  rating: number; // 1-10
  status: Status;
  currentProgress: number; // episodes watched or chapters read
  totalProgress: number | null; // total episodes or chapters (null if unknown)
  coverUrl: string;
  review: string;
  createdAt: string;
  updatedAt: string;
}

export interface GistData {
  version: string;
  lastSync: string;
  notes: AnimeNote[];
}

export interface GistFile {
  filename: string;
  content: string;
}

export interface GistResponse {
  id: string;
  files: {
    [key: string]: {
      filename: string;
      content: string;
      raw_url: string;
    };
  };
  description: string;
  public: boolean;
  created_at: string;
  updated_at: string;
}

export interface Settings {
  githubToken: string;
  gistId: string;
  autoSync: boolean;
}

export type FilterStatus = 'all' | Status;
export type FilterType = 'all' | ContentType;
