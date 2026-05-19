from fastapi import APIRouter, UploadFile, File, HTTPException

from ..models.schemas import UploadResponse
from ..utils.file_manager import generate_task_id, get_upload_path
from ..utils.task_store import create_task
from ..services.audio_service import validate_audio

router = APIRouter()


@router.post("/upload", response_model=UploadResponse)
async def upload_audio(file: UploadFile = File(...)):
    if not file.filename:
        raise HTTPException(400, "No file provided")

    ext = _get_ext(file.filename)
    task_id = generate_task_id()
    filepath = get_upload_path(task_id, ext)

    content = await file.read()
    with open(filepath, "wb") as f:
        f.write(content)

    try:
        duration, fmt = validate_audio(filepath)
    except ValueError as e:
        import os
        os.remove(filepath)
        raise HTTPException(400, str(e))

    task = create_task(task_id)
    task["filepath"] = filepath
    task["filename"] = file.filename
    task["duration"] = duration

    return UploadResponse(
        task_id=task_id,
        filename=file.filename,
        duration=duration,
        format=fmt.lstrip("."),
        size=len(content),
    )


def _get_ext(filename: str) -> str:
    idx = filename.rfind(".")
    return filename[idx:].lower() if idx != -1 else ".bin"
