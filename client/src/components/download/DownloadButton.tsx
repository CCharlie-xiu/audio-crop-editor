import { Download } from 'lucide-react';
import { useApp } from '../../store/app-context';

export default function DownloadButton() {
  const { state } = useApp();

  if (state.phase !== 'done' || !state.croppedUrl) return null;

  const originalName = state.audioFile?.name || 'audio.mp3';
  const downloadName = `cropped_${originalName}`;

  return (
    <div className="mt-4 text-center">
      <a
        href={state.croppedUrl}
        download={downloadName}
        className="inline-flex items-center gap-2 px-6 py-3 bg-accent text-white
          rounded-xl text-sm font-medium hover:bg-accent/90 transition-colors shadow-sm"
      >
        <Download className="w-5 h-5" />
        下载裁剪音频
      </a>
      <p className="text-xs text-text-secondary mt-2">
        {downloadName}
      </p>
    </div>
  );
}
