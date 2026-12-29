"""Editorial inputs and phone-size review for everyday explainers."""
import json
import math
import re
from pathlib import Path
from urllib.parse import urlsplit

from .nodes.qa import run


def choose(options: list[str], used: set[str]) -> str:
    for slug in options:
        if not re.fullmatch(r"[a-z0-9][a-z0-9_-]{0,63}", slug):
            raise ValueError("Use lowercase topic slugs")
        if slug not in used:
            return slug
    raise ValueError("All ideas used. Generate fresh candidates.")


def occupied(path: Path) -> bool:
    return not path.is_dir() or any(path.iterdir())


def shortlist(options: list[str]) -> None:
    used = {p.name for p in Path("episodes").glob("*") if p.is_dir()}
    used.update(p.parent.name[3:] for p in Path("export").glob("sprint_*/*/video.mp4"))
    print("Existing topics:", ", ".join(sorted(used)) or "none")
    if options:
        print("First unused topic:", choose(options, used))


def moment(value: object) -> bool:
    return type(value) in (float, int) and math.isfinite(value)


def validate_build(story: dict, duration: float) -> None:
    """Each row records visible problem, single change and observable retest."""
    if not isinstance(story, dict) or not moment(duration) or duration <= 0:
        raise ValueError("Provide story and duration")
    first = story.get("firstTest")
    if not isinstance(first, str) or not first.strip():
        raise ValueError("Describe the simplest working firstTest before showing the product")
    steps = story.get("steps")
    if not isinstance(steps, list) or len(steps) < 2:
        raise ValueError("Show at least two successive problem/change/retest cycles")
    previous = 0
    used = set()
    for number, step in enumerate(steps, 1):
        if not isinstance(step, dict):
            raise ValueError(f"Invalid step {number}")
        part = step.get("part")
        if not isinstance(part, str) or not re.fullmatch(r"[a-z][a-z0-9_]*", part) or part in used:
            raise ValueError(f"Step {number} needs one distinct part id")
        used.add(part)
        for field in ("problem", "retest"):
            if not isinstance(step.get(field), str) or not step[field].strip():
                raise ValueError(f"Step {number} needs a visible {field}")
        changes = step.get("change")
        if not (isinstance(changes, list) and len(changes) == 1
                and isinstance(changes[0], str) and changes[0].strip()):
            raise ValueError(
                f"Step {number} must list exactly one functional change in 'change'. "
                "Give independent fixes their own visible problem and retest."
            )
        times = step.get("times")
        if not (isinstance(times, list) and len(times) == 3 and all(map(moment, times))
                and previous < times[0] < times[1] < times[2] < duration
                and round(times[2] * 24) < round(duration * 24)
                and len({round(t * 24) for t in [previous, *times]}) == 4):
            raise ValueError(f"Step {number} needs successive distinct shots within the runtime")
        previous = times[2]
    finish = story.get("finishedAt")
    if not (moment(finish) and times[1] <= finish <= times[2]):
        raise ValueError("Show the complete product only after the last change, by its retest")


def validate_story(story: dict, duration: float) -> None:
    if not isinstance(story, dict):
        raise ValueError("Include story in episode.json")
    validate_build(story, duration)
    for key in ("object", "question", "answer", "proof"):
        text = story.get(key)
        if not isinstance(text, str) or not text.strip():
            raise ValueError(f"Missing story.{key}")
    if not story["question"].strip().endswith(("?", "؟")):
        raise ValueError("Open with a question")
    links = story.get("sources")
    if not isinstance(links, list) or not links:
        raise ValueError("Supply sources for claims")
    for link in links:
        if not isinstance(link, str) or urlsplit(link).scheme not in ("https", "http") or not urlsplit(link).hostname:
            raise ValueError("Supply a source URL")
    reveal, back = story.get("reveal"), story.get("return")
    if not (moment(reveal) and moment(back) and 0 < reveal < back < duration and back >= story["finishedAt"]):
        raise ValueError("Show the cause, then return to daily life before the end")
    cues = story.get("captions")
    if not isinstance(cues, list) or not cues:
        raise ValueError("Add timed, plain-language captions")
    previous = 0
    for cue in cues:
        if not isinstance(cue, list) or len(cue) != 3:
            raise ValueError("Caption needs start, end and text")
        start, end, text = cue
        if not (moment(start) and moment(end) and previous <= start < end <= duration
                and isinstance(text, str) and 0 < len(text.strip()) <= 56):
            raise ValueError(f"Check caption intervals and length near {previous}s")
        previous = end


def phone_review(root: Path, video: Path, checksum: str) -> None:
    story = json.loads((root / "episode.json").read_text(encoding="utf-8-sig"))["story"]
    folder = root / "verify_frames"
    folder.mkdir(exist_ok=True)
    for name, time in (("opening", .25), ("cause", story["reveal"]), ("result", story["return"])):
        run("ffmpeg", "-nostdin", "-v", "error", "-y", "-ss", str(time), "-i", str(video),
            "-frames:v", "1", "-vf", "scale=360:640", str(folder / f"phone_{name}.png"))
    steps = story["steps"]
    frames = [round(t * 24) for step in steps for t in step["times"]]
    select = "+".join(f"eq(n,{index})" for index in frames)
    run("ffmpeg", "-nostdin", "-v", "error", "-y", "-i", str(video), "-vf",
        f"select='{select}',scale=270:480,tile=3x{len(steps)}", "-frames:v", "1",
        str(folder / "build.png"))
    run("ffmpeg", "-nostdin", "-v", "error", "-y", "-i", str(video), "-vf",
        "scale=360:640", "-an", "-preset", "veryfast", str(folder / "muted.mp4"))
    (folder / "review.json").write_text(json.dumps({
        "progression": "", "video": checksum, "mute": "", "explanation": "", "sound": "", "cover": "", "facts": ""
    }, indent=2), encoding="utf-8")
    print("Review muted.mp4 and phone_*.png in", folder)



def verify_notes(root: Path, checksum: str) -> None:
    notes = root / "verify_frames/review.json"
    if not notes.is_file():
        raise ValueError("Review file missing")
    report = json.loads(notes.read_text(encoding="utf-8-sig"))
    if report.get("video") != checksum:
        raise ValueError("Review belongs to another render")
    for key in ("progression", "mute", "explanation", "sound", "cover", "facts"):
        note = report.get(key)
        if not isinstance(note, str) or not note.strip():
            raise ValueError(f"Review needed for {key}")
