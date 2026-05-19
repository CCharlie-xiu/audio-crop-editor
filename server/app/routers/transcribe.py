import asyncio

from fastapi import APIRouter, HTTPException

from ..models.schemas import TranscribeRequest, TranscribeStatusResponse, SegmentOut
from ..utils.task_store import get_task, update_task
from ..services.transcription_service import transcribe_audio

router = APIRouter()


@router.post("/transcribe", response_model=TranscribeStatusResponse)
async def start_transcription(req: TranscribeRequest):
    task = get_task(req.task_id)
    if not task:
        raise HTTPException(404, "Task not found")

    if task["status"] != "processing":
        raise HTTPException(400, f"Task already in state: {task['status']}")

    update_task(req.task_id, status="processing")

    asyncio.create_task(_run_transcription(req.task_id, task["filepath"], req.language))

    return TranscribeStatusResponse(task_id=req.task_id, status="processing")


@router.get("/transcribe/{task_id}", response_model=TranscribeStatusResponse)
async def get_transcription_status(task_id: str):
    task = get_task(task_id)
    if not task:
        raise HTTPException(404, "Task not found")
    return TranscribeStatusResponse(
        task_id=task_id,
        status=task["status"],
        segments=task.get("segments"),
        error=task.get("error"),
    )


async def _run_transcription(task_id: str, filepath: str, language: str):
    try:
        loop = asyncio.get_event_loop()
        segments = await loop.run_in_executor(
            None, transcribe_audio, filepath, language
        )
        update_task(task_id, status="done", segments=[s.model_dump() for s in segments])
    except Exception as e:
        update_task(task_id, status="error", error=str(e))
