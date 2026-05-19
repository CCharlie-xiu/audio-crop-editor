from pydantic import BaseModel
from typing import Optional


class UploadResponse(BaseModel):
    task_id: str
    filename: str
    duration: float
    format: str
    size: int


class TranscribeRequest(BaseModel):
    task_id: str
    language: str = "auto"


class SegmentOut(BaseModel):
    id: str
    start: float
    end: float
    text: str


class TranscribeStatusResponse(BaseModel):
    task_id: str
    status: str  # "processing" | "done" | "error"
    segments: Optional[list[SegmentOut]] = None
    error: Optional[str] = None


class CropRequest(BaseModel):
    task_id: str
    segment_ids: list[str]


class CropStatusResponse(BaseModel):
    task_id: str
    status: str  # "processing" | "done" | "error"
    download_url: Optional[str] = None
    error: Optional[str] = None
