"""Exercise real Chrome and FFmpeg in a private studio without touching production."""
import json
import os
import shutil
import subprocess
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from factory.orchestrator.factory import main
from factory.orchestrator.nodes.qa import compare


STORY = {
    "firstTest": "Push a box", "finishedAt": 1.7,
    "steps": [
        {"part":"rollers", "problem": "Drag", "change": ["Add rollers"], "retest": "Box rolls", "times": [.2,.4,.7]},
        {"part":"guide", "problem": "Rollers escape", "change": ["Add guide"], "retest": "Rollers stay", "times": [1,1.5,1.9]}
    ],
    "object": "Test wheel", "question": "Why does it turn?",
    "answer": "A push starts the turn.", "proof": "Compare the two wheels",
    "sources": ["https://example.org/test"], "reveal": 1, "return": 2,
    "captionStyle": "karaoke", "captionTheme": "wissenssnack",
    "captions": [[0, 1, "*RAD*"], [1, 2, "SO GEHT'S!"]],
}


class Pipeline(unittest.TestCase):
    def test_review_and_package(self):
        original = Path.cwd()
        with tempfile.TemporaryDirectory(dir=original / "tests") as work:
            try:
                os.chdir(work)
                Path("scripts").mkdir()
                shutil.copy(original / "scripts/render_mp4.mjs", "scripts")
                shutil.copy(original / "package-lock.json", ".")
                kit = Path("factory/render/threejs/kit")
                shutil.copytree(original / kit, kit)
                for folder in ("node_modules/three/build", "node_modules/three/examples/jsm/loaders",
                               "assets/hdri", "assets/textures/metal"):
                    shutil.copytree(original / folder, folder)
                root = Path("episodes/check")
                (root / "audio").mkdir(parents=True)
                (root / "VISUAL_SPEC.md").write_text("Timing fixture")
                (root / "episode.json").write_text(json.dumps(
                    {"duration": 3, "macro": [2.5, 3], "story": STORY}))
                (root / "index.html").write_text("""<!doctype html><body style="margin:0">
                  <script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js",
                  "three/addons/":"/node_modules/three/examples/jsm/"}}</script>
                  <script type="module">
                    import * as T from 'three';
                    import {createScene} from '/factory/render/threejs/kit/scene/index.js';
                    await createScene({light:()=>{}, build({scene,camera,parts}){
                      camera.position.z=8;
                      for(const [part,y] of [['rollers',0],['guide',1.2]]){
                        const node=new T.Group();
                        scene.add(node);
                        node.position.y=y;
                        node.add(new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial()));
                        parts[part]={node,from:[-1,0,0]};
                      }
                      return t=>scene.background.set(t<1?'#294562':'#ed9232');
                    }});
                  </script>""")
                subprocess.run(["ffmpeg", "-v", "error", "-f", "lavfi", "-i",
                                "sine=frequency=200:duration=3", str(root / "audio/final_mix.mp3")],
                               check=True, timeout=20)

                def stage(action, *extra):
                    with patch("sys.argv", ["studio", action, "--dir", str(root), *extra]):
                        main()

                progress = subprocess.run([
                    "node", "scripts/render_mp4.mjs", "--dir", str(root),
                    "--start", "0", "--end", "1", "--out", "progress.mp4"
                ], check=True, capture_output=True, text=True, timeout=120)
                self.assertIn("24/24 (100%)", progress.stderr)
                stage("plan")
                stage("preview")
                stage("render", "--reviewed")
                refs = root / "verify_frames"
                self.assertTrue((refs / "build.png").is_file())
                self.assertTrue((refs / "muted.mp4").is_file())
                self.assertEqual(len(list(refs.glob("phone_*.png"))), 3)
                self.assertLess(compare(root / "video.mp4",
                                        {i: refs / "frame_0000.png" for i in (0, 24, 71)}), .98)
                cover = ["node", str(original / "scripts/generate_thumbnail.mjs"),
                         "--frame", str(refs / "frame_0000.png"), "--out", str(root / "thumbnail.png")]
                self.assertNotEqual(subprocess.run(cover, capture_output=True, timeout=15).returncode, 0)
                subprocess.run([*cover, "--title", "Warum dreht sich das Rad?", "--theme", "wissenssnack"], check=True, timeout=30)
                (root / "post_info.txt").write_text("Fixture")
                with self.assertRaisesRegex(ValueError, "Review"):
                    stage("export", "--reviewed")
                notes = refs / "review.json"
                report = json.loads(notes.read_text())
                for key in ("progression", "mute", "explanation", "sound", "cover", "facts"):
                    report[key] = f"Fixture observation for {key}"
                notes.write_text(json.dumps(report))
                stage("export", "--reviewed")
                self.assertEqual(len(list(Path("export/sprint_01/01_check").iterdir())), 3)
                with self.assertRaisesRegex(ValueError, "Duplicate"):
                    stage("export", "--reviewed", "--slot", "2")
                with self.assertRaisesRegex(ValueError, "Slot"):
                    stage("export", "--reviewed")
            finally:
                os.chdir(original)

