import { useEffect, useRef, useCallback, useState } from 'react';
import WaveSurfer from 'wavesurfer.js';
import RegionsPlugin from 'wavesurfer.js/dist/plugins/regions.js';
import { useApp } from '../../store/app-context';
import { useFFmpeg } from './useFFmpeg';
import { Play, Pause, SkipForward, RotateCcw, Save, Undo } from 'lucide-react';

export default function PlaybackEditor() {
  const { state, dispatch } = useApp();
  const { cropAndDownload, loading: ffLoading, progress } = useFFmpeg();
  const containerRef = useRef<HTMLDivElement>(null);
  const wsRef = useRef<WaveSurfer | null>(null);
  const regionsRef = useRef<RegionsPlugin | null>(null);
  const currentSegment = useRef<{ start: number } | null>(null);

  const [showGuide, setShowGuide] = useState(true);

  // Initialize wavesurfer
  useEffect(() => {
    if (!containerRef.current || !state.audioUrl) return;

    const regions = RegionsPlugin.create();
    regionsRef.current = regions;

    const ws = WaveSurfer.create({
      container: containerRef.current,
      waveColor: '#D1D5DB',
      progressColor: '#2563EB',
      barWidth: 2,
      barGap: 1,
      barRadius: 2,
      height: 160,
      normalize: true,
      plugins: [regions],
    });

    ws.load(state.audioUrl);

    ws.on('ready', () => {
      // Restore existing keep segments
      state.keepSegments.forEach((seg) => {
        addRegion(seg.start, seg.end);
      });
    });

    ws.on('play', () => {
      dispatch({ type: 'SET_PLAYING', isPlaying: true });
      currentSegment.current = { start: ws.getCurrentTime() };
      setShowGuide(false);
    });

    ws.on('pause', () => {
      dispatch({ type: 'SET_PLAYING', isPlaying: false });
      commitCurrentSegment();
    });

    ws.on('timeupdate', (time) => {
      dispatch({ type: 'SET_TIME', time });
    });

    ws.on('seeking', () => {
      commitCurrentSegment();
    });

    ws.on('finish', () => {
      commitCurrentSegment();
      dispatch({ type: 'SET_PLAYING', isPlaying: false });
    });

    wsRef.current = ws;

    return () => {
      ws.destroy();
      wsRef.current = null;
      regionsRef.current = null;
    };
  }, [state.audioUrl]);

  const addRegion = useCallback((start: number, end: number) => {
    if (!regionsRef.current) return;
    regionsRef.current.addRegion({
      start,
      end,
      color: 'rgba(16, 185, 129, 0.2)',
      drag: false,
      resize: false,
    });
  }, []);

  const commitCurrentSegment = useCallback(() => {
    if (!currentSegment.current || !wsRef.current) return;
    const start = currentSegment.current.start;
    const end = wsRef.current.getCurrentTime();
    currentSegment.current = null;
    if (end - start > 0.2) {
      dispatch({ type: 'ADD_KEEP_SEGMENT', start, end });
      addRegion(start, end);
    }
  }, [dispatch, addRegion]);

  const togglePlay = useCallback(() => {
    if (!wsRef.current) return;
    wsRef.current.playPause();
  }, []);

  const skipForward = useCallback(() => {
    if (!wsRef.current) return;
    const t = Math.min(wsRef.current.getCurrentTime() + 5, state.audioDuration);
    wsRef.current.setTime(t);
  }, [state.audioDuration]);

  const skipBack = useCallback(() => {
    if (!wsRef.current) return;
    const t = Math.max(wsRef.current.getCurrentTime() - 3, 0);
    wsRef.current.setTime(t);
  }, []);

  const reset = useCallback(() => {
    if (!wsRef.current) return;
    wsRef.current.setTime(0);
    commitCurrentSegment();
    dispatch({ type: 'CLEAR_SEGMENTS' });
    // Remove all regions
    if (regionsRef.current) {
      regionsRef.current.clearRegions();
    }
    setShowGuide(true);
  }, [dispatch, commitCurrentSegment]);

  const handleSave = useCallback(async () => {
    if (!state.audioFile || state.keepSegments.length === 0) return;
    commitCurrentSegment();
    dispatch({ type: 'SET_SAVING' });
    await cropAndDownload(state.audioFile, state.keepSegments);
    dispatch({ type: 'SET_DONE' });
  }, [state.audioFile, state.keepSegments, cropAndDownload, dispatch, commitCurrentSegment]);

  const totalKept = state.keepSegments.reduce((acc, s) => acc + (s.end - s.start), 0);

  return (
    <div className="flex flex-col gap-4">
      {/* Guide card */}
      {showGuide && (
        <div className="bg-accent-light/50 border border-accent/20 rounded-xl p-4 text-sm text-text-primary">
          <p className="font-medium mb-1">🎧 使用方法</p>
          <p>按 ▶ 播放，<strong>正常听完的部分</strong>会自动标记为<span className="text-green-600 font-medium">绿色保留</span>。</p>
          <p>不想保留的地方按 <SkipForward className="w-4 h-4 inline" /> <strong>跳过</strong>，标记就不会被记录。</p>
          <p>播放完或选择完毕后，点击 <Save className="w-4 h-4 inline" /> <strong>保存裁剪</strong> 下载结果。</p>
        </div>
      )}

      {/* Waveform */}
      <div className="bg-white rounded-xl border border-border p-4">
        <div ref={containerRef} />
      </div>

      {/* Keep segment bar */}
      {state.keepSegments.length > 0 && (
        <KeepSegmentBar
          segments={state.keepSegments}
          duration={state.audioDuration}
          currentTime={state.currentTime}
        />
      )}

      {/* Controls */}
      <div className="bg-white rounded-xl border border-border p-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button onClick={skipBack} className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-surface transition-colors text-text-secondary" title="后退 3s">
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            onClick={togglePlay}
            className="w-10 h-10 flex items-center justify-center rounded-full bg-accent text-white hover:bg-accent/90 transition-colors"
          >
            {state.isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
          </button>
          <button onClick={skipForward} className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-surface transition-colors text-text-secondary" title="前进 5s（跳过此段）">
            <SkipForward className="w-4 h-4" />
          </button>

          <span className="ml-3 text-sm text-text-secondary font-mono">
            {fmtTime(state.currentTime)} / {fmtTime(state.audioDuration)}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-text-secondary mr-1">
            保留 <strong className="text-green-600">{fmtTime(totalKept)}</strong>
          </span>
          <button onClick={reset} className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-surface transition-colors text-text-secondary" title="重新开始">
            <Undo className="w-4 h-4" />
          </button>
          <button
            onClick={handleSave}
            disabled={state.keepSegments.length === 0 || ffLoading}
            className="flex items-center gap-1.5 px-4 py-2 bg-accent text-white rounded-lg text-sm font-medium
              hover:bg-accent/90 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {ffLoading ? (
              <span>裁剪中 {progress}%</span>
            ) : (
              <>
                <Save className="w-4 h-4" />
                保存裁剪
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

function KeepSegmentBar({ segments, duration, currentTime }: {
  segments: { start: number; end: number }[];
  duration: number;
  currentTime: number;
}) {
  return (
    <div className="bg-white rounded-xl border border-border p-3">
      <div className="text-xs text-text-secondary mb-2">保留段落</div>
      <div className="relative h-6 bg-gray-100 rounded-full overflow-hidden">
        {segments.map((seg, i) => (
          <div
            key={i}
            className="absolute top-0 h-full bg-green-400 rounded-full"
            style={{
              left: `${(seg.start / duration) * 100}%`,
              width: `${((seg.end - seg.start) / duration) * 100}%`,
            }}
          />
        ))}
        {/* Playhead */}
        <div
          className="absolute top-0 h-full w-0.5 bg-black/30"
          style={{ left: `${(currentTime / duration) * 100}%` }}
        />
      </div>
    </div>
  );
}

function fmtTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}
