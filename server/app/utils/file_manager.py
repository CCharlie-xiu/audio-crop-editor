import os
import uuid
from pathlib import Path

from ..config import settings


def get_upload_path(task_id: str, ext: str) -> str:
    path = Path(settings.upload_dir) / f"{task_id}{ext}"
    path.parent.mkdir(parents=True, exist_ok=True)
    return str(path)


def get_output_path(task_id: str) -> str:
    path = Path(settings.output_dir) / f"{task_id}.mp3"
    path.parent.mkdir(parents=True, exist_ok=True)
    return str(path)


def generate_task_id() -> str:
    return uuid.uuid4().hex[:12]


def delete_file(path: str):
    try:
        if path and os.path.exists(path):
            os.remove(path)
    except OSError:
        pass
