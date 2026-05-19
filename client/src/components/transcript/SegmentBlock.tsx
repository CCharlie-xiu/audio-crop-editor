import { cn } from '../../lib/utils';
import { Check, Circle } from 'lucide-react';
import type { Segment } from '../../types';

interface Props {
  segment: Segment;
  onClick: (id: string) => void;
}

export default function SegmentBlock({ segment, onClick }: Props) {
  return (
    <div
      onClick={() => onClick(segment.id)}
      className={cn(
        'group flex items-start gap-3 p-3 rounded-lg cursor-pointer transition-colors',
        segment.selected
          ? 'bg-accent-light/50 border-l-2 border-accent'
          : 'border-l-2 border-transparent hover:bg-surface',
      )}
    >
      <div
        className={cn(
          'mt-0.5 w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 transition-colors',
          segment.selected
            ? 'bg-accent text-white'
            : 'bg-gray-200 text-transparent group-hover:bg-gray-300',
        )}
      >
        {segment.selected ? (
          <Check className="w-3 h-3" />
        ) : (
          <Circle className="w-3 h-3" />
        )}
      </div>

      <div className="flex-1 min-w-0">
        <span className="font-mono text-xs text-text-secondary">
          {formatTime(segment.start)} — {formatTime(segment.end)}
        </span>
        <p
          className={cn(
            'mt-0.5 text-sm leading-relaxed',
            segment.selected ? 'text-text-primary' : 'text-text-secondary',
          )}
        >
          {segment.text}
        </p>
      </div>
    </div>
  );
}

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}
