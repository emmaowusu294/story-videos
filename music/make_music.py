# Makes the music for one story. It fits the beat to the video
# and turns the music down while the voice speaks.
# First make the voice, then run:  python music/make_music.py intro
import json
import math
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

from beats import BEATS
from instruments import RATE
from mixer import put_under_voice, save

PROJECT_DIR = Path(__file__).resolve().parent.parent
# The script reader lives in the voice folder. We use the same one.
sys.path.append(str(PROJECT_DIR / "voice"))
from read_script import read_script  # noqa: E402


def whole_voice(story, script, timings):
    # Joins the voice of all scenes, each at its own place in the video.
    beat = 60 / script["bpm"]
    parts, beats = [], 0
    for scene, timing in zip(script["scenes"], timings):
        sound, rate = sf.read(PROJECT_DIR / "public" / "audio" / story / timing["file"])
        # Change the sound to the same number of samples per second as the music.
        times = np.arange(int(len(sound) / rate * RATE)) / RATE
        parts.append((beats * beat, np.interp(times, np.arange(len(sound)) / rate, sound)))
        # The same rule as in src/shared/timing.ts: a scene lasts whole beats.
        seconds = timing["duration"] + scene.get("pauseAfter", script["normalPause"])
        beats += math.ceil(seconds / beat)
    voice = np.zeros(int((beats * beat + 1) * RATE))
    for start, sound in parts:
        at = int(start * RATE)
        voice[at : at + len(sound)] += sound
    return voice


def main():
    story = sys.argv[1]
    script = read_script(story)
    plan = script["music"]
    folder = PROJECT_DIR / "public" / "audio" / story
    timings = json.loads((folder / "timings.json").read_text(encoding="utf-8"))

    # With a pickup, the video starts in the middle of the first bar.
    # So we make the whole bar, and then cut off the part that is too early.
    early = (4 - plan.get("pickup", 0)) % 4  # in beats
    stops = [(stop["at"] + early, stop["beats"]) for stop in plan.get("stops", [])]
    music = BEATS[plan["beat"]](plan["moods"], stops)
    music = music[:, round(early * 60 / script["bpm"] * RATE) :]
    voice = whole_voice(story, script, timings)
    # If the music ends before the video, add silence. Without it, the music would start again.
    missing = len(voice) - music.shape[1]
    if missing > 0:
        music = np.pad(music, ((0, 0), (0, missing)))
    # A story can choose its own volumes. Soft instruments need a little more than drums.
    levels = {name: plan[key] for name, key in (("gap_db", "gapDb"), ("voice_db", "voiceDb")) if key in plan}
    music = put_under_voice(music, voice, **levels)
    path = PROJECT_DIR / "public" / "music" / plan["file"]
    save(path, music)
    print(f"{plan['file']} is ready: {music.shape[1] / RATE:.1f} seconds")


if __name__ == "__main__":
    main()
