import { createContext, useContext, useReducer, type ReactNode } from 'react';
import type { AppState, AppAction } from '../types';

const initialState: AppState = {
  phase: 'idle',
  audioFile: null,
  audioUrl: null,
  audioDuration: 0,
  keepSegments: [],
  isPlaying: false,
  currentTime: 0,
  error: null,
};

function mergeSegments(segments: { start: number; end: number }[]) {
  if (segments.length === 0) return [];
  const sorted = [...segments].sort((a, b) => a.start - b.start);
  const merged: { start: number; end: number }[] = [];
  for (const s of sorted) {
    if (merged.length > 0 && s.start <= merged[merged.length - 1].end) {
      merged[merged.length - 1].end = Math.max(merged[merged.length - 1].end, s.end);
    } else {
      merged.push({ ...s });
    }
  }
  return merged;
}

function reducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'LOAD_AUDIO':
      return {
        ...initialState,
        phase: 'loaded',
        audioFile: action.file,
        audioUrl: action.url,
        audioDuration: action.duration,
      };
    case 'ADD_KEEP_SEGMENT': {
      if (action.end - action.start < 0.1) return state;
      const segments = mergeSegments([
        ...state.keepSegments,
        { start: action.start, end: action.end },
      ]);
      return { ...state, keepSegments: segments };
    }
    case 'SET_PLAYING':
      return { ...state, isPlaying: action.isPlaying };
    case 'SET_TIME':
      return { ...state, currentTime: action.time };
    case 'SET_SAVING':
      return { ...state, phase: 'saving' };
    case 'SET_DONE':
      return { ...state, phase: 'loaded' };
    case 'SET_ERROR':
      return { ...state, error: action.error, phase: 'loaded' };
    case 'CLEAR_SEGMENTS':
      return { ...state, keepSegments: [] };
    case 'RESET':
      return initialState;
    default:
      return state;
  }
}

const AppContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
}>({ state: initialState, dispatch: () => {} });

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
