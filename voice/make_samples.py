# Makes one short sample per voice, so you can choose the one you like.
# Each sample says scenes 1 to 3.
# Run it with:  python voice/make_samples.py bucket
import sys

import numpy as np
import soundfile as sf

from read_script import read_script
from settings import SAMPLES_DIR
from speak import level, load_kokoro, silence, speak

# The voices to compare.
VOICES = ["am_michael", "bm_george", "af_heart"]


def main():
    story = sys.argv[1] if len(sys.argv) > 1 else "bucket"
    script = read_script(story)
    SAMPLES_DIR.mkdir(exist_ok=True)
    kokoro = load_kokoro()

    for voice in VOICES:
        pieces = []
        for scene in script["scenes"][:3]:
            sound, rate = speak(kokoro, scene["voice"], voice, script["speed"])
            pieces += [sound, silence(script["normalPause"], rate)]

        sample = level(np.concatenate(pieces))
        sf.write(SAMPLES_DIR / f"{story}-{voice}.wav", sample, rate)
        print(f"{voice}: {len(sample) / rate:.1f} seconds")


if __name__ == "__main__":
    main()
