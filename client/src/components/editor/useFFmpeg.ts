import { useRef, useCallback, useState } from 'react';
import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile, toBlobURL } from '@ffmpeg/util';

const BASE = 'https://unpkg.com/@ffmpeg/core@0.12.6/dist/esm';

export function useFFmpeg() {
  const ffRef = useRef<FFmpeg | null>(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  const getFF = useCallback(async () => {
    if (ffRef.current) return ffRef.current;
    const ff = new FFmpeg();
    ff.on('progress', ({ progress: p }: { progress: number }) => {
      setProgress(Math.round(p * 100));
    });
    await ff.load({
      coreURL: await toBlobURL(`${BASE}/ffmpeg-core.js`, 'text/javascript'),
      wasmURL: await toBlobURL(`${BASE}/ffmpeg-core.wasm`, 'application/wasm'),
    });
    ffRef.current = ff;
    return ff;
  }, []);

  const cropAndDownload = useCallback(async (
    file: File,
    segments: { start: number; end: number }[],
  ) => {
    setLoading(true);
    setProgress(0);
    try {
      const ff = await getFF();

      const inputName = `input${getExt(file.name)}`;
      await ff.writeFile(inputName, await fetchFile(file));

      const filterParts = segments.map((s) => `between(t,${s.start},${s.end})`);
      const expr = filterParts.join('+');

      const outputName = 'output.mp3';
      await ff.exec([
        '-i', inputName,
        '-filter_complex', `aselect='${expr}':r=44100,asetpts=N/SR/TE`,
        '-acodec', 'libmp3lame',
        '-b:a', '192k',
        '-y', outputName,
      ]);

      // ff.readFile returns Uint8Array<ArrayBufferLike> which is incompatible
      // with BlobPart in TypeScript 6.x strict mode
      const data: any = await ff.readFile(outputName);
      const blob = new Blob([data], { type: 'audio/mpeg' });
      const url = URL.createObjectURL(blob);

      const a = document.createElement('a');
      a.href = url;
      a.download = `裁剪_${file.name.replace(/\.[^.]+$/, '.mp3')}`;
      a.click();
      URL.revokeObjectURL(url);

      try {
        await ff.deleteFile(inputName);
        await ff.deleteFile(outputName);
      } catch {}
    } finally {
      setLoading(false);
    }
  }, [getFF]);

  return { cropAndDownload, loading, progress };
}

function getExt(name: string): string {
  const i = name.lastIndexOf('.');
  return i >= 0 ? name.slice(i) : '.mp3';
}
