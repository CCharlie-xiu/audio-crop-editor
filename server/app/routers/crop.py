import asyncio
from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse

from ..models.schemas import CropRequest, CropStatusResponse
from ..utils.task_store import get_task, update_task
from ..utils.file_manager import get_output_path
from ..services.crop_service import crop_audio_segments

router = APIRouter()


@router.post("/crop", response_model=CropStatusResponse)
async def start_crop(req: CropRequest):
    task = get_task(req.task_id)
    if not task:
        raise HTTPException(404, "Task not found")
    if not req.segment_ids:
        raise HTTPException(400, "No segments selected")

    update_task(req.task_id, status="processing")

    asyncio.create_task(_run_crop(req.task_id, task["filepath"], req.segment_ids, task["segments"]))

    return CropStatusResponse(task_id=req.task_id, status="processing")


@router.get("/crop/{task_id}", response_model=CropStatusResponse)
async def get_crop_status(task_id: str):
    task = get_task(task_id)
    if not task:
        raise HTTPException(404, "Task not found")
    return CropStatusResponse(
        task_id=task_id,
        status=task["status"],
        download_url=f"/api/download/{task_id}" if task["status"] == "done" else None,
        error=task.get("error"),
    )


@router.get("/download/{task_id}")
async def download_cropped(task_id: str):
    task = get_task(task_id)
    if not task or not task.get("output_path"):
        raise HTTPException(404, "Cropped file not found")

    original_name = task.get("filename", "audio.mp3")
    download_name = f"cropped_{original_name}"
    if not download_name.endswith(".mp3"):
        download_name += ".mp3"

    return FileResponse(
        path=task["output_path"],
        filename=download_name,
        media_type="audio/mpeg",
    )


async def _run_crop(task_id: str, filepath: str, segment_ids: list[str], raw_segments: list[dict]):
    try:
        # Find selected segments
        seg_map = {s["id"]: (s["start"], s["end"]) for s in raw_segments}
        selected = [seg_map[sid] for sid in segment_ids if sid in seg_map]

        if not selected:
            update_task(task_id, status="error", error="No valid segments found")
            return

        output_path = get_output_path(task_id)
        loop = asyncio.get_event_loop()
        await loop.run_in_executor(None, crop_audio_segments, filepath, selected, output_path)

        update_task(task_id, status="done", output_path=output_path)
    except Exception as e:
        update_task(task_id, status="error", error=str(e))
