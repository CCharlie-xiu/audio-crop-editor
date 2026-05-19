import uuid
import os
from faster_whisper import WhisperModel

from ..models.schemas import SegmentOut


# Load model globally (lazy init on first call)
_model = None


def _get_model() -> WhisperModel:
    global _model
    if _model is None:
        # Uses "base" model (good balance of speed/accuracy).
        # 中文推荐 base 或 small；首次运行自动下载约 1GB。
        # 可选: "tiny" (更快但略差) / "small" (更好但稍慢)
        _model = WhisperModel("base", device="cpu", compute_type="int8")
    return _model


def transcribe_audio(filepath: str, language: str = "auto") -> list[SegmentOut]:
    """Transcribe audio using local faster-whisper model. Returns timestamped segments."""
    model = _get_model()

    lang = None if language == "auto" else language

    segments, info = model.transcribe(
        filepath,
        language=lang,
        beam_size=5,
        vad_filter=True,  # filter out silence
    )

    result = []
    for seg in segments:
        result.append(SegmentOut(
            id=uuid.uuid4().hex[:8],
            start=round(seg.start, 2),
            end=round(seg.end, 2),
            text=seg.text.strip(),
        ))

    return result
