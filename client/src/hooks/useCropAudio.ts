import { useCallback } from 'react';
import { useApp } from '../store/app-context';
import { startCrop, pollCrop, getDownloadUrl } from '../lib/api';

export function useCropAudio() {
  const { state, dispatch } = useApp();

  const handleCrop = useCallback(async () => {
    if (!state.taskId) return;

    const selectedIds = state.segments
      .filter((s) => s.selected)
      .map((s) => s.id);

    if (selectedIds.length === 0) return;

    dispatch({ type: 'SET_CROPPING' });

    try {
      await startCrop(state.taskId, selectedIds);

      // Poll for completion
      for (let i = 0; i < 120; i++) {
        await new Promise((r) => setTimeout(r, 1000));
        const result = await pollCrop(state.taskId);
        if (result.status === 'done' && result.download_url) {
          dispatch({ type: 'SET_CROP_DONE', url: getDownloadUrl(state.taskId) });
          return;
        }
        if (result.status === 'error') {
          dispatch({ type: 'SET_ERROR', error: result.error || 'Crop failed' });
          return;
        }
      }
      dispatch({ type: 'SET_ERROR', error: 'Crop timed out' });
    } catch (err: any) {
      dispatch({ type: 'SET_ERROR', error: err.message || 'Crop failed' });
    }
  }, [state.taskId, state.segments, dispatch]);

  return { handleCrop, isCropping: state.phase === 'cropping' };
}
