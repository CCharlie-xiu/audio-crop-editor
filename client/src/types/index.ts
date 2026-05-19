export type AppPhase =
  | 'idle'
  | 'uploaded'
  | 'transcribing'
  | 'transcribed'
  | 'cropping'
  | 'done';

export interface Segment {
  id: string;
  start: number;
  end: number;
  text: string;
  selected: boolean;
}

export interface AppState {
  phase: AppPhase;
  audioFile: File | null;
  taskId: string | null;
  audioUrl: string | null;
  audioDuration: number;
  segments: Segment[];
  croppedUrl: string | null;
  error: string | null;
}

export type AppAction =
  | { type: 'SET_AUDIO'; file: File; url: string; duration: number; taskId: string }
  | { type: 'SET_TRANSCRIBING' }
  | { type: 'SET_TRANSCRIPTION'; segments: Segment[] }
  | { type: 'TOGGLE_SEGMENT'; id: string }
  | { type: 'SELECT_ALL' }
  | { type: 'DESELECT_ALL' }
  | { type: 'SET_CROPPING' }
  | { type: 'SET_CROP_DONE'; url: string }
  | { type: 'SET_ERROR'; error: string }
  | { type: 'RESET' };
