import { useCallback } from 'react';
import { useApp } from '../store/app-context';
import { uploadAudio, startTranscription, pollTranscription } from '../lib/api';
import type { Segment } from '../types';

export function useAudioUpload() {
  const { dispatch } = useApp();

  const handleUpload = useCallback(async (file: File) => {
    try {
      const res = await uploadAudio(file);
      const url = URL.createObjectURL(file);

      dispatch({
        type: 'SET_AUDIO',
        file,
        url,
        duration: res.duration,
        taskId: res.task_id,
      });

      // Auto-start transcription
      dispatch({ type: 'SET_TRANSCRIBING' });
      await startTranscription(res.task_id);

      pollUntilDone(res.task_id, dispatch);
    } catch (err: any) {
      dispatch({ type: 'SET_ERROR', error: err.message || 'Upload failed' });
    }
  }, [dispatch]);

  return { handleUpload };
}

async function pollUntilDone(
  taskId: string,
  dispatch: React.Dispatch<any>,
) {
  const maxAttempts = 120;
  for (let i = 0; i < maxAttempts; i++) {
    await new Promise((r) => setTimeout(r, 2000));
    try {
      const result = await pollTranscription(taskId);
      if (result.status === 'done' && result.segments) {
        const segments: Segment[] = result.segments.map((s) => ({
          ...s,
          selected: true,
        }));
        dispatch({ type: 'SET_TRANSCRIPTION', segments });
        return;
      }
      if (result.status === 'error') {
        dispatch({ type: 'SET_ERROR', error: result.error || 'Transcription failed' });
        return;
      }
    } catch {
      dispatch({ type: 'SET_ERROR', error: 'Transcription polling failed' });
      return;
    }
  }
  dispatch({ type: 'SET_ERROR', error: 'Transcription timed out' });
}
