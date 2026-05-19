import type { Segment } from '../types';

interface UploadResponse {
  task_id: string;
  filename: string;
  duration: number;
  format: string;
  size: number;
}

interface TranscribeStatus {
  task_id: string;
  status: 'processing' | 'done' | 'error';
  segments?: { id: string; start: number; end: number; text: string }[];
  error?: string;
}

interface CropStatus {
  task_id: string;
  status: 'processing' | 'done' | 'error';
  download_url?: string;
  error?: string;
}

export async function uploadAudio(file: File): Promise<UploadResponse> {
  const form = new FormData();
  form.append('file', file);
  const res = await fetch('/api/upload', { method: 'POST', body: form });
  if (!res.ok) throw new Error((await res.json()).detail || 'Upload failed');
  return res.json();
}

export async function startTranscription(taskId: string, language = 'auto'): Promise<void> {
  const res = await fetch('/api/transcribe', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ task_id: taskId, language }),
  });
  if (!res.ok) throw new Error((await res.json()).detail || 'Failed to start transcription');
}

export async function pollTranscription(taskId: string, signal?: AbortSignal): Promise<TranscribeStatus> {
  const res = await fetch(`/api/transcribe/${taskId}`, { signal });
  if (!res.ok) throw new Error('Failed to poll transcription');
  return res.json();
}

export async function startCrop(taskId: string, segmentIds: string[]): Promise<void> {
  const res = await fetch('/api/crop', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ task_id: taskId, segment_ids: segmentIds }),
  });
  if (!res.ok) throw new Error((await res.json()).detail || 'Failed to start crop');
}

export async function pollCrop(taskId: string, signal?: AbortSignal): Promise<CropStatus> {
  const res = await fetch(`/api/crop/${taskId}`, { signal });
  if (!res.ok) throw new Error('Failed to poll crop');
  return res.json();
}

export function getDownloadUrl(taskId: string): string {
  return `/api/download/${taskId}`;
}
