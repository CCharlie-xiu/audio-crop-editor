import { useSegmentSelection } from '../../hooks/useSegmentSelection';
import { useCropAudio } from '../../hooks/useCropAudio';
import SegmentBlock from './SegmentBlock';
import SelectionToolbar from './SelectionToolbar';
import { useApp } from '../../store/app-context';
import { Loader2 } from 'lucide-react';

export default function TranscriptPanel() {
  const { state } = useApp();
  const { segments, toggle, selectAll, deselectAll, selectedCount, selectedDuration, totalCount } =
    useSegmentSelection();
  const { handleCrop, isCropping } = useCropAudio();

  if (state.phase === 'idle' || state.phase === 'uploaded') return null;

  return (
    <div className="bg-white rounded-xl border border-border flex flex-col relative">
      <SelectionToolbar
        selectedCount={selectedCount}
        totalCount={totalCount}
        selectedDuration={selectedDuration}
        onSelectAll={selectAll}
        onDeselectAll={deselectAll}
        onCrop={handleCrop}
        disabled={isCropping}
      />

      {state.phase === 'transcribing' && (
        <div className="flex items-center justify-center gap-2 py-16 text-text-secondary">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>正在转写音频...</span>
        </div>
      )}

      {state.phase === 'cropping' && (
        <div className="flex items-center justify-center gap-2 py-16 text-text-secondary">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>正在裁剪音频...</span>
        </div>
      )}

      {state.phase === 'transcribed' && (
        <div className="overflow-y-auto flex-1 max-h-[500px] p-2 space-y-0.5">
          {segments.map((seg) => (
            <SegmentBlock key={seg.id} segment={seg} onClick={toggle} />
          ))}
        </div>
      )}
    </div>
  );
}
