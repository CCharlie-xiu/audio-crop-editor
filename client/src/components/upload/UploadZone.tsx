import { Music, Upload } from 'lucide-react';
import { useCallback, useRef } from 'react';
import { useAudioUpload } from '../../hooks/useAudioUpload';
import { useApp } from '../../store/app-context';

export default function UploadZone() {
  const { handleUpload } = useAudioUpload();
  const { state } = useApp();
  const inputRef = useRef<HTMLInputElement>(null);

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const file = e.dataTransfer.files[0];
      if (file && file.type.startsWith('audio/')) {
        handleUpload(file);
      }
    },
    [handleUpload],
  );

  const onFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleUpload(file);
    },
    [handleUpload],
  );

  return (
    <div className="flex-1 flex items-center justify-center p-8">
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        className="border-2 border-dashed border-border rounded-2xl p-16
          flex flex-col items-center gap-4 cursor-pointer
          hover:border-accent hover:bg-accent-light/30 transition-colors
          max-w-lg w-full"
      >
        <div className="w-16 h-16 bg-accent-light rounded-full flex items-center justify-center">
          <Music className="w-8 h-8 text-accent" />
        </div>
        <p className="text-lg font-medium text-text-primary">
          拖放音频文件到此处
        </p>
        <p className="text-sm text-text-secondary">
          或点击选择文件
        </p>
        <div className="flex gap-2 mt-2">
          {['MP3', 'WAV', 'M4A', 'OGG'].map((fmt) => (
            <span
              key={fmt}
              className="px-2 py-0.5 bg-surface rounded text-xs text-text-secondary"
            >
              {fmt}
            </span>
          ))}
        </div>
        {state.error && (
          <p className="text-red-500 text-sm mt-2">{state.error}</p>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="audio/*"
          className="hidden"
          onChange={onFileSelect}
        />
      </div>
    </div>
  );
}
