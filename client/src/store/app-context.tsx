import { createContext, useContext, useReducer, type ReactNode } from 'react';
import type { AppState, AppAction, Segment } from '../types';

const initialState: AppState = {
  phase: 'idle',
  audioFile: null,
  taskId: null,
  audioUrl: null,
  audioDuration: 0,
  segments: [],
  croppedUrl: null,
  error: null,
};

function reducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_AUDIO':
      return {
        ...state,
        phase: 'uploaded',
        audioFile: action.file,
        audioUrl: action.url,
        audioDuration: action.duration,
        taskId: action.taskId,
        segments: [],
        croppedUrl: null,
        error: null,
      };
    case 'SET_TRANSCRIBING':
      return { ...state, phase: 'transcribing', error: null };
    case 'SET_TRANSCRIPTION':
      return { ...state, phase: 'transcribed', segments: action.segments };
    case 'TOGGLE_SEGMENT':
      return {
        ...state,
        segments: state.segments.map((s) =>
          s.id === action.id ? { ...s, selected: !s.selected } : s
        ),
      };
    case 'SELECT_ALL':
      return {
        ...state,
        segments: state.segments.map((s) => ({ ...s, selected: true })),
      };
    case 'DESELECT_ALL':
      return {
        ...state,
        segments: state.segments.map((s) => ({ ...s, selected: false })),
      };
    case 'SET_CROPPING':
      return { ...state, phase: 'cropping', error: null };
    case 'SET_CROP_DONE':
      return { ...state, phase: 'done', croppedUrl: action.url };
    case 'SET_ERROR':
      return { ...state, phase: 'uploaded', error: action.error };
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
