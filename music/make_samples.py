# Makes one short sample of every beat, so you can listen and choose.
# The sound files go into out/beats/.
# Run it with:  python music/make_samples.py
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

from beats import BEATS
from instruments import RATE
from mixer import save

FOLDER = Path(__file__).resolve().parent.parent / "out" / "beats"

# The moods of every bar (see beats.py). Each sample is about 15 seconds:
# build-up, a silence of one beat, the drop, and one last hit.
SAMPLES = {
    "a": ("beat-a-quirky", ["start", "more", "rise", "drop", "drop", "drop", "end"]),
    "b": ("beat-b-sneaky", ["start", "more", "rise", "drop", "drop", "drop", "end"]),
    "c": ("beat-c-energy", ["start", "more", "rise", "drop", "drop", "drop", "drop", "end"]),
}



def make(letter):
    name, moods = SAMPLES[letter]
    music = BEATS[letter](moods)
    save(FOLDER / f"{name}.wav", music)
    return f"{name}.wav is ready: {music.shape[1] / RATE:.1f} seconds"


if __name__ == "__main__":
    # Make all three at the same time, because that is faster.
    with ProcessPoolExecutor(max_workers=3) as workers:
        for message in workers.map(make, SAMPLES):
            print(message)
