# Makes the simple sounds with maths: drip, two footsteps, pour, thud,
# whoosh, key taps, swipe, pop, a heavy slam, a fridge door,
# and the soft ones: knock, bird, paper, plate and door.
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


def whoosh():
    # Air that rushes past: the noise gets brighter and louder, then falls again.
    seconds = 0.42
    t = clock(seconds)
    sound = np.zeros(len(t))
    for i, (low, high) in enumerate([(200, 600), (600, 1500), (1500, 3600)]):
        # The bright bands come in the middle, when the camera is fastest.
        sound += noise(seconds, low, high) * np.exp(-(((t - 0.15) / (0.1 - i * 0.02)) ** 2)) * (1 - i * 0.22)
    return sound


def key_tap(hz):
    # A finger on a phone: a tiny click and a small hollow bump.
    t = clock(0.06)
    return 0.7 * noise(0.06, 1800, 6500) * np.exp(-t / 0.003) + 0.6 * np.sin(2 * np.pi * hz * t) * np.exp(-t / 0.008)


def swipe():
    # Like a hand that sweeps everything off a table. It falls from high to low.
    seconds = 0.3
    t = clock(seconds)
    sound = np.zeros(len(t))
    for i, (low, high) in enumerate([(3200, 7000), (1500, 3200), (600, 1500)]):
        sound += noise(seconds, low, high) * np.exp(-(((t - 0.05 - i * 0.055) / 0.045) ** 2))
    return sound


def pop():
    # A bubble: the pitch jumps up very fast.
    t = clock(0.12)
    hz = 380 + 900 * np.minimum(t / 0.035, 1)
    return np.sin(2 * np.pi * np.cumsum(hz) / RATE) * np.exp(-t / 0.022)


def slam():
    # Something very heavy lands. The middle tones let a phone speaker play it too.
    t = clock(0.75)
    deep = tone(190, 44, 0.75, 0.16)
    body = tone(420, 120, 0.75, 0.05)
    dust = noise(0.75, 150, 2200) * np.exp(-t / 0.035)
    return np.tanh(2.2 * (deep + 0.6 * body + 0.5 * dust))


def fridge_open():
    # The rubber seal lets go ("pff"), and then the bottles shake a little.
    t = clock(0.3)
    seal = noise(0.3, 250, 1600) * np.exp(-t / 0.03) + 0.8 * tone(210, 120, 0.3, 0.03)
    glass = np.zeros(len(t))
    for delay, hz in [(0.07, 2450), (0.1, 3120), (0.15, 2700)]:
        late = np.maximum(t - delay, 0)
        glass += np.sin(2 * np.pi * hz * late) * np.exp(-late / 0.022) * (t > delay)
    return seal + 0.13 * glass


def fridge_close():
    # A heavy door with a soft edge: a low bump, then the seal and the bottles.
    t = clock(0.35)
    bump = tone(200, 82, 0.35, 0.05) + 0.6 * noise(0.35, 120, 900) * np.exp(-t / 0.025)
    glass = np.zeros(len(t))
    for delay, hz in [(0.02, 2600), (0.06, 3300), (0.09, 2380)]:
        late = np.maximum(t - delay, 0)
        glass += np.sin(2 * np.pi * hz * late) * np.exp(-late / 0.025) * (t > delay)
    return np.tanh(1.6 * bump) + 0.14 * glass


def knock():
    # A hand on a wooden door: a short hollow "tok" with a soft skin sound.
    t = clock(0.3)
    sound = tone(250, 172, 0.3, 0.05) + 0.6 * tone(420, 365, 0.3, 0.032) + 0.28 * tone(760, 690, 0.3, 0.016)
    return sound + 0.25 * noise(0.3, 300, 1800) * np.exp(-t / 0.007)


def bird():
    # A small bird sings three short notes.
    sound = np.zeros(int(0.62 * RATE))
    for delay, low, high, size in [(0, 2500, 3500, 0.8), (0.15, 2900, 3900, 1), (0.34, 3300, 2600, 0.7)]:
        t = clock(0.13)
        way = t / 0.13
        hz = low + (high - low) * way + 130 * np.sin(2 * np.pi * 34 * t)
        note = np.sin(2 * np.pi * np.cumsum(hz) / RATE) * np.sin(np.pi * way) ** 2
        at = int(delay * RATE)
        sound[at : at + len(note)] += note * size
    return sound


def paper():
    # A sheet that slides and bends: many tiny rustles.
    seconds = 0.45
    t = clock(seconds)
    sound = 0.3 * noise(seconds, 1500, 6000) * np.sin(np.pi * t / seconds) ** 2
    for _ in range(22):
        at = random.uniform(0.02, 0.38)
        late = np.maximum(t - at, 0)
        sound += noise(seconds, 1800, 7000) * np.exp(-late / 0.008) * (t > at) * random.uniform(0.1, 0.5)
    return sound


def plate():
    # A plate that is put down softly: a low bump and a little ring.
    t = clock(0.5)
    ring = sum(np.sin(2 * np.pi * hz * t) * np.exp(-t / fade) * size
               for hz, fade, size in [(1310, 0.09, 0.3), (2240, 0.07, 0.24), (3470, 0.04, 0.12)])
    return tone(210, 130, 0.5, 0.035) + ring


def door():
    # The handle clicks, and then the door moves slowly through the air.
    seconds = 0.7
    t = clock(seconds)
    click = 0.5 * key_tap(480)
    sound = 0.4 * noise(seconds, 120, 700) * np.exp(-(((t - 0.28) / 0.15) ** 2))
    # A very quiet old hinge
    hz = 300 + 70 * np.sin(2 * np.pi * 1.1 * t)
    sound += 0.07 * np.sin(2 * np.pi * np.cumsum(hz) / RATE) * (0.5 + 0.5 * np.sin(2 * np.pi * 26 * t)) * np.exp(-(((t - 0.3) / 0.13) ** 2))
    sound[: len(click)] += click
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
    save("whoosh", whoosh())
    save("key-1", key_tap(620))
    save("key-2", key_tap(760))
    save("key-3", key_tap(540))
    save("swipe", swipe())
    save("pop", pop())
    save("slam", slam())
    save("fridge-open", fridge_open())
    save("fridge-close", fridge_close())
    save("knock", knock())
    save("bird", bird())
    save("paper", paper())
    save("plate", plate())
    save("door", door())
    print("The sounds are ready.")
