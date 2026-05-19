import subprocess
from pathlib import Path


def crop_audio_segments(
    input_path: str,
    segments: list[tuple[float, float]],
    output_path: str,
):
    """
    Crop audio to keep only specified segments using FFmpeg.
    Single contiguous segment → fast copy mode.
    Multiple segments → aselect filter + asetpts normalization.
    """
    Path(output_path).parent.mkdir(parents=True, exist_ok=True)

    # Sort by start time
    segments = sorted(segments, key=lambda s: s[0])

    # If single segment, use fast copy mode
    if len(segments) == 1:
        start, end = segments[0]
        cmd = [
            "ffmpeg", "-i", input_path,
            "-ss", str(start),
            "-to", str(end),
            "-c", "copy",
            "-y", output_path,
        ]
    else:
        # Build aselect filter expression
        filter_parts = [f"between(t,{s},{e})" for s, e in segments]
        aselect_expr = "+".join(filter_parts)
        cmd = [
            "ffmpeg", "-i", input_path,
            "-filter_complex",
            f"aselect='{aselect_expr}':r=44100, asetpts=N/SR/TE",
            "-acodec", "libmp3lame",
            "-b:a", "192k",
            "-y", output_path,
        ]

    result = subprocess.run(cmd, capture_output=True, text=True, timeout=600)

    if result.returncode != 0:
        raise RuntimeError(f"FFmpeg error: {result.stderr[:500]}")
