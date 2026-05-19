import { Scissors, Undo } from 'lucide-react';
import { useApp } from '../../store/app-context';
import UploadZone from '../upload/UploadZone';
import PlaybackEditor from '../editor/PlaybackEditor';

export default function AppShell() {
  const { state, dispatch } = useApp();

  const handleFile = (file: File) => {
    const url = URL.createObjectURL(file);

    // Use Audio element to get duration (simple, no ffprobe needed)
    const audio = new Audio(url);
    audio.addEventListener('loadedmetadata', () => {
      dispatch({
        type: 'LOAD_AUDIO',
        file,
        url,
        duration: audio.duration,
      });
    }, { once: true });
    audio.addEventListener('error', () => {
      // Fallback: if can't load metadata, try with a timeout
      setTimeout(() => {
        dispatch({
          type: 'LOAD_AUDIO',
          file,
          url,
          duration: 0,
        });
      }, 1000);
    }, { once: true });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="h-12 border-b border-border flex items-center px-4 gap-2 flex-shrink-0">
        <Scissors className="w-5 h-5 text-accent" />
        <span className="font-semibold text-text-primary text-sm">音频版裁剪</span>
        <span className="text-xs text-text-secondary ml-auto">
          {state.audioFile?.name || ''}
        </span>
        {state.audioFile && (
          <button
            onClick={() => {
              if (state.audioUrl) URL.revokeObjectURL(state.audioUrl);
              dispatch({ type: 'RESET' });
            }}
            className="text-xs text-text-secondary hover:text-text-primary flex items-center gap-1"
          >
            <Undo className="w-3 h-3" />
            重新选择
          </button>
        )}
      </header>

      <main className="flex-1 flex flex-col max-w-4xl w-full mx-auto px-4 py-6 gap-4">
        {state.phase === 'idle' ? (
          <UploadZone onFile={handleFile} error={state.error} />
        ) : (
          <PlaybackEditor />
        )}
      </main>
    </div>
  );
}
