import { useCallback } from 'react';
import { useApp } from '../store/app-context';

export function useSegmentSelection() {
  const { state, dispatch } = useApp();

  const toggle = useCallback(
    (id: string) => dispatch({ type: 'TOGGLE_SEGMENT', id }),
    [dispatch],
  );

  const selectAll = useCallback(
    () => dispatch({ type: 'SELECT_ALL' }),
    [dispatch],
  );

  const deselectAll = useCallback(
    () => dispatch({ type: 'DESELECT_ALL' }),
    [dispatch],
  );

  const selectedCount = state.segments.filter((s) => s.selected).length;
  const selectedDuration = state.segments
    .filter((s) => s.selected)
    .reduce((acc, s) => acc + (s.end - s.start), 0);

  return {
    segments: state.segments,
    toggle,
    selectAll,
    deselectAll,
    selectedCount,
    selectedDuration,
    totalCount: state.segments.length,
  };
}
