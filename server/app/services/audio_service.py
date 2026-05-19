import subprocess
import json
import re
from pathlib import Path

from ..config import settings

ALLOWED_EXTS = {".mp3", ".wav", ".m4a", ".ogg", ".flac", ".aac", ".wma"}


def validate_audio(filepath: str) -> tuple[float, str]:
    """Validate audio file and return (duration_seconds, format)."""
    ext = Path(filepath).suffix.lower()
    if ext not in ALLOWED_EXTS:
        raise ValueError(f"Unsupported format: {ext}")

    size_mb = Path(filepath).stat().st_size / (1024 * 1024)
    if size_mb > settings.max_file_size_mb:
        raise ValueError(f"File too large: {size_mb:.1f}MB (max {settings.max_file_size_mb}MB)")

    duration = probe_duration(filepath)
    if duration > settings.max_duration_minutes * 60:
        raise ValueError(f"Audio too long: {duration/60:.1f}min (max {settings.max_duration_minutes}min)")

    return duration, ext


def probe_duration(filepath: str) -> float:
    """Use ffprobe to get audio duration."""
    try:
        result = subprocess.run(
            ["ffprobe", "-v", "quiet", "-print_format", "json",
             "-show_format", filepath],
            capture_output=True, text=True, timeout=30,
        )
        data = json.loads(result.stdout)
        return float(data["format"]["duration"])
    except (FileNotFoundError, json.JSONDecodeError, KeyError, subprocess.TimeoutExpired):
        # fallback: try ffmpeg
        try:
            result = subprocess.run(
                ["ffmpeg", "-i", filepath, "-f", "null", "-"],
                capture_output=True, text=True, timeout=30,
            )
            match = re.search(r"time=(\d+):(\d+):(\d+\.\d+)", result.stderr)
            if match:
                h, m, s = match.groups()
                return int(h) * 3600 + int(m) * 60 + float(s)
        except (FileNotFoundError, subprocess.TimeoutExpired):
            pass
        return 0.0


def reencode_for_whisper(input_path: str, output_path: str) -> str:
    """Re-encode audio to 16kHz mono WAV for Whisper API (reduces size)."""
    cmd = [
        "ffmpeg", "-i", input_path,
        "-ar", "16000", "-ac", "1",
        "-c:a", "pcm_s16le",
        "-y", output_path,
    ]
    subprocess.run(cmd, capture_output=True, text=True, timeout=300)
    return output_path
