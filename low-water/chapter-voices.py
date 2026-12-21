"""Generate only missing local dialogue takes. The game itself needs no Python runtime."""
import json
import os
import subprocess
from pathlib import Path

from kokoro_onnx import Kokoro

root = Path(__file__).resolve().parent
script = json.loads((root / "chapter-lines.json").read_text(encoding="utf-8"))
engine = Kokoro(
    os.getenv("KOKORO_MODEL", "/tmp/king-k.onnx"),
    os.getenv("KOKORO_VOICES", "/tmp/king-voices.bin"),
)
for index, (voice, line) in enumerate(script, 37):
    output = root / f"{index}.mp3"
    if output.exists():
        continue
    samples, rate = engine.create(line, voice, speed=0.95, lang="en-us")
    subprocess.run(
        [
            "ffmpeg", "-loglevel", "error", "-f", "f32le", "-ar", str(rate),
            "-i", "-", "-b:a", "80k", str(output),
        ],
        input=samples.tobytes(),
        check=True,
    )
