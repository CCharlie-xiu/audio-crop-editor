import { Music } from 'lucide-react';
import { useRef, useCallback } from 'react';

interface Props {
  onFile: (file: File) => void;
  error?: string | null;
}

export default function UploadZone({ onFile, error }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback((file: File) => {
    if (file.type.startsWith('audio/') || file.name.match(/\.(mp3|wav|m4a|ogg|flac)$/i)) {
      onFile(file);
    }
  }, [onFile]);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const onChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  }, [handleFile]);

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
        <p className="text-lg font-medium text-text-primary">拖放音频文件到此处</p>
        <p className="text-sm text-text-secondary">或点击选择文件</p>
        <div className="flex gap-2 mt-2">
          {['MP3', 'WAV', 'M4A', 'OGG'].map((fmt) => (
            <span key={fmt} className="px-2 py-0.5 bg-surface rounded text-xs text-text-secondary">{fmt}</span>
          ))}
        </div>
        {error && <p className="text-red-500 text-sm">{error}</p>}
        <input ref={inputRef} type="file" accept="audio/*" className="hidden" onChange={onChange} />
      </div>
    </div>
  );
}
