"""Measure the encoded file, using source images from this render only."""
import json
import re
import subprocess
from pathlib import Path


def run(*cmd: str) -> str:
    result = subprocess.run(cmd, capture_output=True, text=True, timeout=180, check=True)
    return result.stdout + result.stderr


def streams(path: Path) -> list[dict]:
    return json.loads(run("ffprobe", "-v", "error", "-show_streams",
                          "-of", "json", str(path)))["streams"]


def check_media(video: Path, frames: int) -> None:
    info = streams(video)
    v, = [s for s in info if s["codec_type"] == "video"]
    a, = [s for s in info if s["codec_type"] == "audio"]
    if (v["width"], v["height"], v["codec_name"], v["pix_fmt"], v["r_frame_rate"],
            int(v["nb_frames"])) != (1080, 1920, "h264", "yuv420p", "24/1", frames):
        raise ValueError("Unexpected frame count or video format")
    if (a["codec_name"] != "aac" or abs(float(a["duration"]) - frames / 24) > .08
            or abs(float(a["start_time"]) - float(v["start_time"])) > .05):
        raise ValueError("Audio timing or format mismatch")
    levels = run("ffmpeg", "-nostdin", "-xerror", "-i", str(video), "-map", "0:a:0",
                 "-af", "volumedetect", "-f", "null", "-")
    peak = re.search(r"max_volume: (-?[\d.]+) dB", levels)
    if not peak or float(peak[1]) < -60:
        raise ValueError("Missing or effectively silent soundtrack")


def compare(video: Path, references: dict[int, Path]) -> float:
    if len(references) < 3 or not video.is_file():
        return 0.0
    scores = []
    for frame, png in references.items():
        if not png.is_file():
            return 0.0
        log = run("ffmpeg", "-nostdin", "-xerror", "-ss", f"{frame/24:.9f}",
                  "-i", str(video), "-i", str(png), "-filter_complex",
                  "[0:v]setpts=PTS-STARTPTS[v];[1:v]format=yuv420p[r];"
                  "[v][r]ssim=shortest=1", "-an", "-frames:v", "1", "-f", "null", "-")
        score = re.search(r"All:([0-9.]+)", log)
        if not score:
            return 0.0
        scores.append(float(score[1]))
    return min(scores)


async def _compare_frames(video_path: Path, verify_dir: Path) -> float:
    if not verify_dir.is_dir() or not video_path.is_file():
        return 0.0
    count = int(next(s for s in streams(video_path) if s["codec_type"] == "video")["nb_frames"])
    return compare(video_path, {i: verify_dir / f"frame_{i:04d}.png"
                                for i in {0, count - 1, *range(24, count, 72)}})

