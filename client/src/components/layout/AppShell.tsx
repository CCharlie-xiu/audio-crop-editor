import { Scissors } from 'lucide-react';
import { useApp } from '../../store/app-context';
import UploadZone from '../upload/UploadZone';
import WaveformPanel from '../waveform/WaveformPanel';
import TranscriptPanel from '../transcript/TranscriptPanel';
import DownloadButton from '../download/DownloadButton';

export default function AppShell() {
  const { state } = useApp();

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="h-12 border-b border-border flex items-center px-4 gap-2 flex-shrink-0">
        <Scissors className="w-5 h-5 text-accent" />
        <span className="font-semibold text-text-primary text-sm">音频版裁剪</span>
        <span className="text-xs text-text-secondary ml-auto">
          {state.audioFile?.name || ''}
        </span>
      </header>

      {/* Content */}
      <main className="flex-1 flex flex-col max-w-5xl w-full mx-auto px-4 py-6 gap-4">
        <UploadZone />

        {state.audioUrl && (
          <WaveformPanel />
        )}

        <TranscriptPanel />
        <DownloadButton />
      </main>
    </div>
  );
}
