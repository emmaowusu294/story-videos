# Makes the voice for a whole story: one sound file per scene,
# plus "timings.json", which tells the animation how long everything takes.
# Run it with:  python voice/make_voice.py bucket
# Add  --scene=1  to make only the voice of scene 1 again (for stories with music).
# Add  --times  to keep the sound files and only find the word times again.
import json
import sys

import soundfile as sf

from on_beat import speak_on_beat
from read_script import read_script
from settings import PROJECT_DIR
from speak import level, load_kokoro, speak
from word_times import find_word_times, load_whisper


def main():
    names = [a for a in sys.argv[1:] if not a.startswith("--")]
    story = names[0] if names else "bucket"
    only_times = "--times" in sys.argv
    only_scene = next((int(a.split("=")[1]) for a in sys.argv if a.startswith("--scene=")), None)
    script = read_script(story)
    folder = PROJECT_DIR / "public" / "audio" / story
    folder.mkdir(parents=True, exist_ok=True)

    # A story with music puts its words on the beat. That has its own file: on_beat.py
    if "bpm" in script and not only_times:
        kokoro, whisper = load_kokoro(), load_whisper()
        scenes = []
        old = json.loads((folder / "timings.json").read_text(encoding="utf-8")) if only_scene else []
        for scene in script["scenes"]:
            if only_scene and scene["id"] != only_scene:
                # Keep the sound file and the times that we already have.
                scenes.append(next(timing for timing in old if timing["id"] == scene["id"]))
                continue
            name = f"scene-{scene['id']:02d}.wav"
            words, matched, duration = speak_on_beat(
                kokoro, whisper, scene, script, folder / name, sf.write
            )
            scenes.append({"id": scene["id"], "file": name, "duration": duration, "words": words})
            print(f"Scene {scene['id']}: {duration:.2f}s, {matched}/{len(words)} words matched")
        save_times(folder, scenes)
        return

    # Step 1: speak every scene (or only measure the files we already have).
    kokoro = None if only_times else load_kokoro()
    scenes = []
    for scene in script["scenes"]:
        name = f"scene-{scene['id']:02d}.wav"
        if kokoro:
            sound, rate = speak(kokoro, scene["voice"], script["voice"], script["speed"])
            sf.write(folder / name, level(sound), rate)
        duration = sf.info(folder / name).duration
        scenes.append({"id": scene["id"], "file": name, "duration": duration})
    del kokoro  # free the memory before the next model starts

    # Step 2: find the time of every word.
    whisper = load_whisper()
    for scene, timing in zip(script["scenes"], scenes):
        words, matched = find_word_times(
            whisper, folder / timing["file"], scene["voice"], timing["duration"]
        )
        timing["words"] = words
        print(f"Scene {scene['id']}: {timing['duration']:.2f}s, {matched}/{len(words)} words matched")

    save_times(folder, scenes)


def save_times(folder, scenes):
    (folder / "timings.json").write_text(json.dumps(scenes, indent=2), encoding="utf-8")
    print(f"Voice total: {sum(s['duration'] for s in scenes):.1f} seconds")


if __name__ == "__main__":
    main()
