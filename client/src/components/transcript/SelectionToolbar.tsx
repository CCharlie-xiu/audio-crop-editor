import { Scissors } from 'lucide-react';

interface Props {
  selectedCount: number;
  totalCount: number;
  selectedDuration: number;
  onSelectAll: () => void;
  onDeselectAll: () => void;
  onCrop: () => void;
  disabled?: boolean;
}

export default function SelectionToolbar({
  selectedCount,
  totalCount,
  selectedDuration,
  onSelectAll,
  onDeselectAll,
  onCrop,
  disabled,
}: Props) {
  if (totalCount === 0) return null;

  return (
    <div className="flex items-center justify-between p-3 border-b border-border bg-white rounded-t-xl sticky top-0 z-10">
      <div className="flex items-center gap-3">
        <span className="text-sm text-text-secondary">
          已选择 <strong className="text-text-primary">{selectedCount}</strong>/{totalCount} 段
          （{formatTime(selectedDuration)}）
        </span>
        <button
          onClick={onSelectAll}
          className="text-xs text-accent hover:underline"
        >
          全部选择
        </button>
        <button
          onClick={onDeselectAll}
          className="text-xs text-text-secondary hover:underline"
        >
          取消全选
        </button>
      </div>

      <button
        onClick={onCrop}
        disabled={disabled || selectedCount === 0}
        className="flex items-center gap-1.5 px-4 py-1.5 bg-accent text-white
          rounded-lg text-sm font-medium hover:bg-accent/90 transition-colors
          disabled:opacity-40 disabled:cursor-not-allowed"
      >
        <Scissors className="w-4 h-4" />
        裁剪选中
      </button>
    </div>
  );
}

function formatTime(sec: number): string {
  if (sec < 60) return `${sec.toFixed(1)}s`;
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}m${s}s`;
}
