import time
import threading
from typing import Optional

from ..models.schemas import SegmentOut

_tasks: dict[str, dict] = {}
_lock = threading.Lock()
_TTL = 30 * 60  # 30 minutes


def create_task(task_id: str) -> dict:
    with _lock:
        task = {
            "task_id": task_id,
            "status": "processing",
            "filepath": None,
            "filename": None,
            "duration": 0.0,
            "segments": [],
            "output_path": None,
            "error": None,
            "created_at": time.time(),
        }
        _tasks[task_id] = task
        return task


def get_task(task_id: str) -> Optional[dict]:
    with _lock:
        return _tasks.get(task_id)


def update_task(task_id: str, **kwargs):
    with _lock:
        task = _tasks.get(task_id)
        if task:
            task.update(kwargs)


def cleanup_old_tasks():
    now = time.time()
    with _lock:
        expired = [tid for tid, t in _tasks.items() if now - t["created_at"] > _TTL]
        for tid in expired:
            del _tasks[tid]
