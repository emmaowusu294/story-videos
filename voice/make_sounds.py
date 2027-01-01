# Makes the simple sounds with maths: drip, two footsteps, pour and thud.
# No recordings are used. Run it with:  python voice/make_sounds.py
import numpy as np
import soundfile as sf

from settings import PROJECT_DIR

RATE = 48000  # sound samples per second
FOLDER = PROJECT_DIR / "public" / "audio" / "sounds"
# A fixed seed gives the same "random" noise every time.
random = np.random.default_rng(7)


def clock(seconds):
    return np.arange(int(seconds * RATE)) / RATE


def tone(start_hz, end_hz, seconds, fade):
    # A tone that slides from one pitch to another and fades out.
    t = clock(seconds)
    pitch = end_hz + (start_hz - end_hz) * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(pitch) / RATE) * np.exp(-t / fade)


def noise(seconds, low, high):
    # Soft noise that only keeps the pitches between "low" and "high".
    count = int(seconds * RATE)
    spectrum = np.fft.rfft(random.normal(size=count))
    hz = np.fft.rfftfreq(count, 1 / RATE)
    spectrum *= 1 / (1 + (hz / high) ** 4) * (1 - 1 / (1 + (hz / low) ** 4))
    sound = np.fft.irfft(spectrum, count)
    return sound / np.max(np.abs(sound))


def drip():
    # "Plip": the pitch jumps up, with two quiet echoes like in an empty room.
    plip = tone(520, 1250, 0.25, 0.045)
    sound = np.zeros(int(0.8 * RATE))
    for delay, size in [(0, 1), (0.12, 0.28), (0.25, 0.1)]:
        at = int(delay * RATE)
        sound[at : at + len(plip)] += plip * size
    return sound


def footstep(low_hz):
    # A soft bump, plus a little sand.
    t = clock(0.18)
    return tone(low_hz * 1.6, low_hz, 0.18, 0.03) + 0.5 * noise(0.18, 200, 1400) * np.exp(-t / 0.025)


def thud():
    t = clock(0.5)
    return tone(130, 52, 0.5, 0.09) + 0.35 * noise(0.5, 60, 500) * np.exp(-t / 0.04)


def pour():
    # Running water: soft noise, plus many small bubbles.
    seconds = 7
    sound = 0.45 * noise(seconds, 350, 2600)
    for _ in range(seconds * 26):
        hz = random.uniform(350, 1000)
        bubble = tone(hz, hz * 1.5, 0.08, 0.02) * random.uniform(0.1, 0.4)
        at = random.integers(0, len(sound) - len(bubble))
        sound[at : at + len(bubble)] += bubble
    return sound


def save(name, sound):
    sound = sound / np.max(np.abs(sound)) * 0.8
    # Very short fades at both ends, so there are no clicks.
    edge = int(0.003 * RATE)
    sound[:edge] *= np.linspace(0, 1, edge)
    sound[-edge:] *= np.linspace(1, 0, edge)
    sf.write(FOLDER / f"{name}.wav", sound, RATE)


if __name__ == "__main__":
    FOLDER.mkdir(parents=True, exist_ok=True)
    save("drip", drip())
    save("step-1", footstep(85))
    save("step-2", footstep(98))
    save("thud", thud())
    save("pour", pour())
    print("The sounds are ready.")
