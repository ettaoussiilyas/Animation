"""Local, scene-driven production. Each review applies only to unchanged inputs."""
import argparse
import asyncio
from datetime import datetime, timezone
import hashlib
import json
import math
import re
import shutil
import stat
import subprocess
import sys
import tempfile
from pathlib import Path

from .editorial import phone_review, shortlist, validate_build, validate_story, verify_notes
from .nodes.qa import _compare_frames, check_media, compare, streams


def validate_timing(duration: float, start: float, end: float) -> None:
    if not (all(math.isfinite(x) for x in (duration, start, end))
            and 0 <= start < end <= duration and duration >= 3 and end - start >= .5):
        raise ValueError("Invalid duration or macro interval")


def load_episode(root: Path) -> tuple[int, int, int]:
    for item in ("index.html", "episode.json", "VISUAL_SPEC.md", "audio/final_mix.mp3"):
        path = root / item
        if not path.is_file() or not path.stat().st_size:
            raise ValueError(f"Required episode input missing: {item}")
    spec = json.loads((root / "episode.json").read_text(encoding="utf-8-sig"))
    start, end = spec["macro"]
    duration = spec["duration"]
    validate_timing(duration, start, end)
    validate_story(spec.get("story"), duration)
    audio = next(s for s in streams(root / "audio/final_mix.mp3") if s["codec_type"] == "audio")
    if abs(float(audio["duration"]) - duration) > .08:
        raise ValueError("Mix length must match the episode")
    return round(duration * 24), round(start * 24), round(end * 24)


def hash_stream(source) -> str:
    result = hashlib.sha256()
    for chunk in iter(lambda: source.read(1024 * 1024), b""):
        result.update(chunk)
    return result.hexdigest()


def digest(path: Path) -> str:
    with path.open("rb") as source:
        return hash_stream(source)


def signature(root: Path) -> str:
    files = [Path("scripts/render_mp4.mjs"), Path("package-lock.json")]
    for folder in (root, Path("factory/render/threejs/kit"), Path("assets")):
        files.extend(p for p in folder.rglob("*") if p.is_file()
                     and "verify_frames" not in p.parts and p.suffix != ".mp4"
                     and p.name not in {"thumbnail.png", "post_info.txt", ".review.json"})
    return hashlib.sha256(json.dumps([(str(p), digest(p)) for p in sorted(files)]).encode()).hexdigest()


def render(root: Path, name: str, start: int, stop: int) -> float:
    output = root / name
    count = stop - start
    args = ["node", "scripts/render_mp4.mjs", "--dir", str(root), "--out", name]
    folder = root / "verify_frames"
    if name == "video.mp4":
        args += ["--duration", str(count / 24)]
        refs = {i: folder / f"frame_{i:04d}.png" for i in {0, count-1, *range(24, count, 72)}}
    else:
        args += ["--start", str(start / 24), "--end", str(stop / 24)]
        refs = {i: folder / f"clip_frame_{start+i}.png" for i in (0, count//2, count-1)}
    result = subprocess.run(args, check=True, stdout=subprocess.PIPE, text=True, timeout=14400)
    if "Console/Page errors: 0" not in result.stdout.splitlines():
        raise ValueError("Missing render log")
    check_media(output, count)
    score = compare(output, refs)
    if score < .98:
        raise ValueError(f"Source comparison failed: {score}")
    print(name, "minimum SSIM", score)
    return score


EXPORT_FILES = ("video.mp4", "thumbnail.png", "post_info.txt")


def regular_dir(folder: Path, info) -> bool:
    # is_junction is Python 3.12+; reparse-point check also covers older Windows.
    return (stat.S_ISDIR(info.st_mode) and not folder.is_symlink()
            and not getattr(folder, "is_junction", lambda: False)()
            and not (getattr(info, "st_file_attributes", 0) & getattr(stat, "FILE_ATTRIBUTE_REPARSE_POINT", 0)))


def export_inventory(base: Path = Path("export")) -> tuple[list[Path], list[str]]:
    """Fail closed on inaccessible/partial slots; never mutate the export tree."""
    slots, issues = [], []

    def children(folder: Path, pattern: str, missing_ok: bool = False) -> list[Path]:
        try:
            info = folder.lstat()
            if not regular_dir(folder, info):
                raise ValueError("not a regular directory")
            return [p for p in folder.iterdir() if re.fullmatch(pattern, p.name)]
        except FileNotFoundError as exc:
            if not missing_ok:
                issues.append(f"{folder}: {exc}")
        except (OSError, ValueError) as exc:
            issues.append(f"{folder}: {exc}")
        return []

    for sprint in children(base, r"sprint_\d+", missing_ok=True):
        for slot in children(sprint, r"\d{2}_[a-z0-9_-]+"):
            # A matching directory name is reserved even when its contents cannot be listed.
            slots.append(slot)
            try:
                info = slot.lstat()
                if not regular_dir(slot, info):
                    raise ValueError("not a regular slot directory")
            except (OSError, ValueError) as exc:
                issues.append(f"{slot}: {exc}")
                continue
            for name in EXPORT_FILES:
                file = slot / name
                try:
                    info = file.lstat()
                    if not stat.S_ISREG(info.st_mode) or file.is_symlink() or info.st_size <= 0:
                        raise ValueError("missing, empty or non-regular deliverable")
                    with file.open("rb") as source:
                        if not source.read(1):
                            raise ValueError("empty or unreadable deliverable")
                except (OSError, ValueError) as exc:
                    issues.append(f"{file}: {exc}")
    return slots, issues


def package(root: Path, sprint: int, slot: int) -> tuple[Path, dict[str, str]]:
    video = root / "video.mp4"
    thumb = root / "thumbnail.png"
    image, = streams(thumb)
    if (image["width"], image["height"], image["codec_name"]) != (1080, 1920, "png"):
        raise ValueError("Invalid cover")
    if not (root / "post_info.txt").read_text(encoding="utf-8-sig").strip():
        raise ValueError("Empty post")
    if not 1 <= sprint <= 99 or not 1 <= slot <= 6:
        raise ValueError("Invalid sprint or episode")
    folder = Path("export") / f"sprint_{sprint:02d}"
    slots, issues = export_inventory()
    if issues:
        raise ValueError("Export inventory not verifiable; no copy or cleanup:\n" + "\n".join(issues))
    if any(entry.parent == folder and entry.name.startswith(f"{slot:02d}_") for entry in slots):
        raise ValueError("Slot already in use")
    checksums = {name: digest(root / name) for name in EXPORT_FILES}
    if any(digest(entry / "video.mp4") == checksums["video.mp4"] for entry in slots):
        raise ValueError("Duplicate video")
    folder.mkdir(parents=True, exist_ok=True)
    dest = folder / f"{slot:02d}_{root.name}"
    with tempfile.TemporaryDirectory(dir=folder) as tmp:
        stage = Path(tmp) / "package"
        stage.mkdir()
        for name in EXPORT_FILES:
            shutil.copy2(root / name, stage / name)
            if digest(stage / name) != checksums[name]:
                raise ValueError(f"Copied deliverable differs: {name}")
        # Recheck slot immediately before publishing the local folder. Never replace it.
        if any(p.name.startswith(f"{slot:02d}_") for p in folder.iterdir()):
            raise ValueError("Slot already in use")
        stage.rename(dest)
    for name in EXPORT_FILES:
        if digest(dest / name) != checksums[name]:
            raise ValueError(f"Final deliverable differs: {dest / name}; keep local render")
    print(f"Verified local 3-pack: {dest}")
    return dest, checksums


def record_export_review(root: Path, dest: Path, checksums: dict[str, str], data: dict) -> None:
    """Keep review evidence in the existing episode journal before --clean."""
    notes = json.loads((root / "verify_frames/review.json").read_text(encoding="utf-8-sig"))
    receipt = {"export": dest.as_posix(), "sha256": checksums, "source": data["source"],
               "clips": data["clips"], "review": notes}
    with (root / "VISUAL_SPEC.md").open("a", encoding="utf-8") as journal:
        journal.write("\n\n### Export verified before cleanup (" + datetime.now(timezone.utc).isoformat() + ")\n\n")
        journal.write("Technical copy verification only; manual review notes preserved as recorded.\n\n```json\n")
        journal.write(json.dumps(receipt, ensure_ascii=False, indent=2) + "\n```\n")


def clean_episode(root: Path) -> int:
    """Remove heavy redundant render/QA artifacts after export, keeping tiny reusable source."""
    reclaimed = 0
    for name in ("video.mp4", "test_hook.mp4", "test_macro.mp4", "thumbnail.png", ".review.json"):
        target = root / name
        if target.is_file():
            reclaimed += target.stat().st_size
            target.unlink()
    vf = root / "verify_frames"
    if vf.is_dir():
        for p in vf.rglob("*"):
            if p.is_file():
                reclaimed += p.stat().st_size
        shutil.rmtree(vf)
    print(f"Cleaned {root.name}: freed {reclaimed / (1024 * 1024):.2f} MB")
    return reclaimed


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("stage", choices=["topics", "plan", "preview", "render", "export-check", "export", "clean"])
    parser.add_argument("--dir", type=Path)
    parser.add_argument("--ideas", nargs="+")
    parser.add_argument("--reviewed", action="store_true")
    parser.add_argument("--clean", action="store_true")
    parser.add_argument("--sprint", type=int, default=1)
    parser.add_argument("--slot", type=int, default=1)
    args = parser.parse_args()
    if args.stage == "topics":
        shortlist(args.ideas or [])
        return
    if args.stage == "export-check":
        slots, issues = export_inventory()
        print(f"Export slots: {len(slots)}; issues: {len(issues)} (read-only)")
        if issues:
            print("\n".join(issues))
            parser.exit(2, "BLOCKED: verify existing exports before production or cleanup.\n")
        print("All detected slots have three readable non-empty files; integrity/quality not established by this check.")
        return
    if not args.dir:
        parser.error("Specify --dir episodes/<slug>")
    root = args.dir.resolve()
    if root.parent != Path("episodes").resolve() or not re.fullmatch("[a-z0-9_-]+", root.name):
        parser.error("Use episodes/<slug> for production")
    if args.stage == "clean":
        parser.error("Standalone clean disabled: use verified export --clean or explicitly approved maintenance with proven backup.")
    if args.stage == "plan":
        if hasattr(sys.stdout, "reconfigure"):
            sys.stdout.reconfigure(encoding="utf-8")
        spec = json.loads((root / "episode.json").read_text(encoding="utf-8-sig"))
        story = spec.get("story")
        validate_build(story, spec.get("duration"))
        print("First test:", story["firstTest"])
        for step in story["steps"]:
            print(step["times"], step["problem"], "->", step["change"][0], "->", step["retest"])
        print("Complete product at", story["finishedAt"])
        return
    frames, start, end = load_episode(root)
    review = root / ".review.json"
    current = signature(root)
    if args.stage == "preview":
        render(root, "test_hook.mp4", 0, 72)
        render(root, "test_macro.mp4", start, end)
        data = {"source": current, "clips": [digest(root / name) for name in
                                              ("test_hook.mp4", "test_macro.mp4")]}
    else:
        if not args.reviewed or not review.exists():
            parser.error("Inspect the previous stage before using --reviewed")
        data = json.loads(review.read_text())
        if data["source"] != current or data["clips"] != [
                digest(root / name) for name in ("test_hook.mp4", "test_macro.mp4")]:
            parser.error("Inputs changed. Repeat preview")
        video = root / "video.mp4"
        if args.stage == "render":
            render(root, "video.mp4", 0, frames)
            data["video"] = digest(video)
            phone_review(root, video, data["video"])
        else:
            if data.get("video") != digest(video):
                parser.error("Unverified video")
            verify_notes(root, data["video"])
            check_media(video, frames)
            if asyncio.run(_compare_frames(video, root / "verify_frames")) < .98:
                parser.error("Reference mismatch")
            dest, checksums = package(root, args.sprint, args.slot)
            if args.clean:
                record_export_review(root, dest, checksums, data)
                clean_episode(root)
            return
    review.write_text(json.dumps(data))


if __name__ == "__main__":
    main()

