import { useRef, useEffect, useCallback } from 'react';
import WaveSurfer from 'wavesurfer.js';
import RegionsPlugin from 'wavesurfer.js/dist/plugins/regions.js';
import { useApp } from '../../store/app-context';
import { Play, Pause, RotateCcw } from 'lucide-react';

export default function WaveformPanel() {
  const { state } = useApp();
  const containerRef = useRef<HTMLDivElement>(null);
  const wsRef = useRef<WaveSurfer | null>(null);
  const regionsRef = useRef<RegionsPlugin | null>(null);
  const isPlayingRef = useRef(false);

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
      height: 120,
      normalize: true,
      plugins: [regions],
    });

    ws.load(state.audioUrl);

    ws.on('ready', () => {
      // Create regions for each segment
      if (regionsRef.current && state.segments.length > 0) {
        state.segments.forEach((seg) => {
          regionsRef.current!.addRegion({
            id: seg.id,
            start: seg.start,
            end: seg.end,
            color: seg.selected
              ? 'rgba(37, 99, 235, 0.15)'
              : 'rgba(239, 68, 68, 0.12)',
            drag: false,
            resize: false,
          });
        });
      }
    });

    ws.on('play', () => { isPlayingRef.current = true; });
    ws.on('pause', () => { isPlayingRef.current = false; });

    wsRef.current = ws;

    return () => {
      ws.destroy();
      wsRef.current = null;
      regionsRef.current = null;
    };
  }, [state.audioUrl]);

  // Update region colors when segments selection changes
  useEffect(() => {
    if (!regionsRef.current) return;
    const rp = regionsRef.current;
    state.segments.forEach((seg) => {
      const region = rp.getRegions().find((r) => r.id === seg.id);
      if (region) {
        region.setOptions({
          color: seg.selected
            ? 'rgba(37, 99, 235, 0.15)'
            : 'rgba(239, 68, 68, 0.12)',
        });
      }
    });
  }, [state.segments]);

  const togglePlay = useCallback(() => {
    if (!wsRef.current) return;
    wsRef.current.playPause();
  }, []);

  if (state.phase === 'idle') return null;

  return (
    <div className="bg-white rounded-xl border border-border p-4">
      <div ref={containerRef} className="mb-3" />

      <div className="flex items-center gap-3 text-sm text-text-secondary">
        <button
          onClick={togglePlay}
          className="w-8 h-8 flex items-center justify-center rounded-full
            bg-accent text-white hover:bg-accent/90 transition-colors"
        >
          {isPlayingRef.current ? (
            <Pause className="w-4 h-4" />
          ) : (
            <Play className="w-4 h-4 ml-0.5" />
          )}
        </button>

        <span>
          {formatTime(state.audioDuration)}
        </span>

        {state.phase === 'transcribing' && (
          <span className="text-accent ml-auto">正在转写中...</span>
        )}
      </div>
    </div>
  );
}

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}
