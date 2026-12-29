import asyncio
import unittest
from pathlib import Path
from factory.orchestrator.nodes.qa import _compare_frames


class StudioTests(unittest.TestCase):
    def test_missing_reference_fails(self):
        self.assertEqual(asyncio.run(_compare_frames(Path("absent.mp4"), Path("absent"))), 0)

    def test_no_motor_fallback(self):
        from factory.orchestrator.factory import load_episode
        with self.assertRaises(ValueError):
            load_episode(Path("missing-scene"))

    def test_reject_bad_timing(self):
        from factory.orchestrator.factory import validate_timing
        for data in [(4, 3, 8), (40, -1, 8), (40, 12, 11), (float("nan"), 4, 6)]:
            with self.assertRaises(ValueError):
                validate_timing(*data)

    def test_missing_story_cannot_pass(self):
        from factory.orchestrator.editorial import validate_story
        with self.assertRaises(ValueError):
            validate_story({}, 10)

    def test_no_incomplete_or_unsupported_story(self):
        from factory.orchestrator.editorial import validate_story
        from test_pipeline import STORY
        for change in ({"answer": ""}, {"sources": ["trust me"]}, {"return": 3},
                       {"question": "A machine"}, {"captions": [[0, 2, "long " * 20]]},
                       {"reveal": -1}, {"captions": [[0, 2, "one"], [1, 3, "two"]]}):
            with self.subTest(change=change), self.assertRaises(ValueError):
                validate_story({**STORY, **change}, 3)

    def test_topic_history(self):
        from factory.orchestrator.editorial import choose
        options = ["wheel", "fridge", "zip"]
        self.assertEqual(choose(options, {"wheel"}), "fridge")
        with self.assertRaises(ValueError):
            choose(options, set(options))


    def test_finished_product_first_and_missing_retests_fail(self):
        from factory.orchestrator.editorial import validate_story
        from test_pipeline import STORY
        old = {k: v for k, v in STORY.items() if k not in ("firstTest", "steps", "finishedAt")}
        with self.assertRaises(ValueError):
            validate_story(old, 3)
        steps = STORY["steps"]
        for change in ({"steps": steps[:1]}, {"steps": [steps[0], dict(steps[1], part="rollers")]}, {"firstTest": ""},
                       {"finishedAt": 0}, {"finishedAt": 2.9},
                       {"steps": [dict(steps[0], retest=""), steps[1]]},
                       {"steps": [dict(steps[0], times=[.4,.2,.6]), steps[1]]},
                       {"steps": [steps[0], dict(steps[1], times=[.3,.9,1.9])]}):
            with self.subTest(change=change), self.assertRaises(ValueError):
                validate_story({**STORY, **change}, 3)


    def test_empty_or_partial_export_is_blocked(self):
        import tempfile
        from factory.orchestrator.factory import export_inventory
        with tempfile.TemporaryDirectory() as tmp:
            directory = Path(tmp) / "sprint_01" / "01_empty"
            directory.mkdir(parents=True)
            slots, issues = export_inventory(Path(tmp))
            self.assertEqual(slots, [directory])
            self.assertEqual(len(issues), 3)
            (directory / "post_info.txt").write_text("partial")
            self.assertEqual(len(export_inventory(Path(tmp))[1]), 2)

    def test_export_copy_hashes_duplicate_guard_and_review_receipt(self):
        import json
        import os
        import tempfile
        from unittest.mock import patch
        from factory.orchestrator.factory import package, export_inventory, record_export_review, digest
        original = Path.cwd()
        with tempfile.TemporaryDirectory() as tmp:
            try:
                os.chdir(tmp)
                source = Path("episodes/demo")
                (source / "verify_frames").mkdir(parents=True)
                for name in ("video.mp4", "thumbnail.png", "post_info.txt"):
                    (source / name).write_text("fake " + name, encoding="utf-8")
                (source / "VISUAL_SPEC.md").write_text("Test journal", encoding="utf-8")
                (source / "verify_frames/review.json").write_text(json.dumps({"video": "fake", "facts": "fixture"}))
                with patch("factory.orchestrator.factory.streams", return_value=[{"width":1080,"height":1920,"codec_name":"png"}]):
                    dest, hashes = package(source, 1, 1)
                    self.assertEqual(len(hashes), 3)
                    self.assertEqual(hashes["video.mp4"], digest(dest / "video.mp4"))
                    self.assertEqual(export_inventory()[1], [])
                    with self.assertRaisesRegex(ValueError, "Duplicate"):
                        package(source, 1, 2)
                    with self.assertRaisesRegex(ValueError, "Slot"):
                        package(source, 1, 1)
                    partial = Path("export/sprint_01/03_partial")
                    partial.mkdir()
                    with self.assertRaisesRegex(ValueError, "inventory not verifiable"):
                        package(source, 1, 4)
                    self.assertFalse(Path("export/sprint_01/04_demo").exists())
                    record_export_review(source, dest, hashes, {"source":"fake-source", "clips":["a","b"]})
                    self.assertIn(hashes["video.mp4"], (source / "VISUAL_SPEC.md").read_text(encoding="utf-8"))
                    self.assertTrue((source / "verify_frames/review.json").exists())
            finally:
                os.chdir(original)

    def test_clean_episode_removes_heavy_artifacts_keeps_source(self):
        import tempfile
        from factory.orchestrator.factory import clean_episode
        with tempfile.TemporaryDirectory() as tmp:
            ep = Path(tmp) / "demo"
            (ep / "verify_frames").mkdir(parents=True)
            (ep / "audio").mkdir()
            (ep / "index.html").write_text("<html></html>")
            (ep / "audio/final_mix.mp3").write_bytes(b"mp3")
            for f in ("video.mp4", "test_hook.mp4", "test_macro.mp4", "thumbnail.png", ".review.json", "verify_frames/muted.mp4"):
                (ep / f).write_bytes(b"0" * 1024)
            freed = clean_episode(ep)
            self.assertEqual(freed, 6144)
            self.assertTrue((ep / "index.html").is_file())
            self.assertTrue((ep / "audio/final_mix.mp3").is_file())
            self.assertFalse((ep / "video.mp4").exists())
            self.assertFalse((ep / "verify_frames").exists())
