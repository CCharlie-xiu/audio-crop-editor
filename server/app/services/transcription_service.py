import uuid
from openai import OpenAI

from ..config import settings
from ..models.schemas import SegmentOut
from .audio_service import reencode_for_whisper


def transcribe_audio(filepath: str, language: str = "auto") -> list[SegmentOut]:
    """Transcribe audio using OpenAI Whisper API. Returns timestamped segments."""
    if not settings.openai_api_key:
        raise ValueError("OPENAI_API_KEY not configured")

    client = OpenAI(api_key=settings.openai_api_key)

    # Re-encode to 16kHz mono WAV for Whisper (smaller = faster + cheaper)
    import tempfile
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
        reencoded = reencode_for_whisper(filepath, tmp.name)

    try:
        with open(reencoded, "rb") as audio_file:
            kwargs = {
                "model": "whisper-1",
                "file": audio_file,
                "response_format": "verbose_json",
                "timestamp_granularities": ["segment"],
            }
            if language and language != "auto":
                kwargs["language"] = language

            response = client.audio.transcriptions.create(**kwargs)

        segments = []
        for seg in response.segments:
            segments.append(SegmentOut(
                id=uuid.uuid4().hex[:8],
                start=round(seg.start, 2),
                end=round(seg.end, 2),
                text=seg.text.strip(),
            ))
        return segments
    finally:
        import os
        os.unlink(reencoded)
