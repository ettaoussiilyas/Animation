"""Regression tests for the build-from-zero storyboard."""
import unittest

from factory.orchestrator.editorial import validate_build


class Storyboard(unittest.TestCase):
    def test_rejects_multiple_changes_in_one_parts_group(self):
        story = {
            "firstTest": "Push a box",
            "finishedAt": 1.7,
            "steps": [
                {"part": "rollers", "problem": "The box drags",
                 "change": ["Add rollers"], "retest": "The box rolls", "times": [.2, .4, .7]},
                {"part": "lock", "problem": "The lid lifts and leaks",
                 "change": ["Add a gasket", "Add a clamp", "Add a valve seat"],
                 "retest": "The rim stays still and sealed", "times": [1, 1.5, 1.9]},
            ],
        }
        with self.assertRaisesRegex(ValueError, "Step 2 must list exactly one"):
            validate_build(story, 3)
        story["steps"][1]["change"] = ["Add a clamp"]
        validate_build(story, 3)
