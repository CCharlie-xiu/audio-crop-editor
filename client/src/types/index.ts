export type AppPhase = 'idle' | 'loaded' | 'saving';

export interface KeepSegment {
  start: number;
  end: number;
}

export interface AppState {
  phase: AppPhase;
  audioFile: File | null;
  audioUrl: string | null;
  audioDuration: number;
  keepSegments: KeepSegment[];
  isPlaying: boolean;
  currentTime: number;
  error: string | null;
}

export type AppAction =
  | { type: 'LOAD_AUDIO'; file: File; url: string; duration: number }
  | { type: 'ADD_KEEP_SEGMENT'; start: number; end: number }
  | { type: 'SET_PLAYING'; isPlaying: boolean }
  | { type: 'SET_TIME'; time: number }
  | { type: 'SET_SAVING' }
  | { type: 'SET_DONE' }
  | { type: 'SET_ERROR'; error: string }
  | { type: 'CLEAR_SEGMENTS' }
  | { type: 'RESET' };
