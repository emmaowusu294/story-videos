# The instruments of the beat maker. Every sound is made with maths.
# No recordings and no samples are used, so all of it is our own.
#
# Each function gives back one sound as a list of numbers (a numpy array).
# The mixer (mixer.py) then puts these sounds in the right place in time.
from functools import lru_cache

import numpy as np

RATE = 48000  # sound samples per second
# A fixed seed gives the same "random" noise every time.
random = np.random.default_rng(21)

NOTE_NAMES = {"C": 0, "C#": 1, "Db": 1, "D": 2, "D#": 3, "Eb": 3, "E": 4, "F": 5,
              "F#": 6, "Gb": 6, "G": 7, "G#": 8, "Ab": 8, "A": 9, "A#": 10, "Bb": 10, "B": 11}


# ---------- Small helpers ----------

def pitch(note):
    # Turns a note name such as "A4" into its pitch in hertz (A4 is 440).
    steps = NOTE_NAMES[note[:-1]] + 12 * int(note[-1]) - 57
    return 440 * 2 ** (steps / 12)


def clock(seconds):
    # The time of every sample: 0, 1/48000, 2/48000 ...
    return np.arange(int(seconds * RATE)) / RATE


def slide(start_hz, end_hz, seconds, speed):
    # A clean tone that slides quickly from one pitch to another.
    t = clock(seconds)
    hz = end_hz + (start_hz - end_hz) * np.exp(-t * speed)
    return np.sin(2 * np.pi * np.cumsum(hz) / RATE)


def noise(seconds, low, high):
    # Hiss that only keeps the pitches between "low" and "high".
    count = int(seconds * RATE)
    spectrum = np.fft.rfft(random.normal(size=count))
    hz = np.fft.rfftfreq(count, 1 / RATE)
    spectrum *= 1 / (1 + (hz / high) ** 6) * (1 - 1 / (1 + (hz / low) ** 6))
    sound = np.fft.irfft(spectrum, count)
    return sound / np.max(np.abs(sound))


def drive(sound, amount):
    # Pushes the sound gently, so it gets warmer and fuller.
    # Deep notes get extra overtones, so a small phone speaker can play them.
    return np.tanh(sound * amount) / np.tanh(amount)


def finish(sound, seconds_in=0.001, seconds_out=0.006):
    # Tiny fades at both ends (so there are no clicks) and a top level of 1.
    sound = np.array(sound)
    a, b = int(seconds_in * RATE), int(seconds_out * RATE)
    sound[:a] *= np.linspace(0, 1, a)
    sound[-b:] *= np.linspace(1, 0, b)
    return sound / np.max(np.abs(sound))


def saw(hz, seconds, cutoff):
    # A bright, buzzy wave, built from many pure tones.
    # "cutoff" says how bright it is at every moment, like a filter that closes.
    t = clock(seconds)
    sound = np.zeros(len(t))
    for n in range(1, int(min(48, 15000 / hz)) + 1):
        sound += np.sin(2 * np.pi * n * hz * t) / n / np.sqrt(1 + (n * hz / cutoff) ** 4)
    return sound


# ---------- Drums ----------

def kick(deep_hz=50, length=0.34, punch=1.0):
    # Two layers: a deep body that drops in pitch, and a short click on top.
    t = clock(length)
    body = slide(deep_hz * 4.2, deep_hz, length, 38) * np.exp(-t / (length * 0.38))
    click = noise(length, 1500, 7000) * np.exp(-t / 0.004)
    return finish(drive(body, 2.2) + 0.28 * punch * click)


def snare():
    # A short tone for the drum, and noise for the wires under it.
    t = clock(0.26)
    body = slide(330, 185, 0.26, 40) * np.exp(-t / 0.05)
    wires = noise(0.26, 1200, 9000) * np.exp(-t / 0.07)
    return finish(drive(0.7 * body + 0.8 * wires, 1.6))


def clap():
    # Many hands never clap at exactly the same time,
    # so this is three quick bursts and then a longer one.
    seconds = 0.32
    t = clock(seconds)
    shape = np.zeros(len(t))
    for delay, fade, size in [(0, 0.004, 0.7), (0.011, 0.004, 0.8), (0.021, 0.005, 0.7), (0.031, 0.06, 1)]:
        late = t - delay
        shape += np.where(late >= 0, size * np.exp(-np.maximum(late, 0) / fade), 0)
    return finish(drive(noise(seconds, 850, 5200) * shape, 1.7))


def snap():
    # A finger snap: a tiny tick, then a hollow "tok" from the hand.
    t = clock(0.2)
    tick = noise(0.2, 2400, 9000) * np.exp(-t / 0.005)
    hollow = noise(0.2, 1500, 2900) * np.exp(-np.maximum(t - 0.006, 0) / 0.02) * (t > 0.006)
    ring = np.sin(2 * np.pi * 1950 * t) * np.exp(-t / 0.014)
    return finish(0.6 * tick + 0.9 * hollow + 0.3 * ring)


def hat(open_hat=False):
    # Six clashing tones sound like metal. Noise makes it airy.
    fade = 0.1 if open_hat else 0.022
    seconds = 0.32 if open_hat else 0.1
    t = clock(seconds)
    metal = sum(np.sign(np.sin(2 * np.pi * hz * t)) for hz in (3170, 4210, 5430, 6290, 7610, 8880))
    # Keep only the high part of the metal, so it does not sound like a beep.
    spectrum = np.fft.rfft(metal)
    hz = np.fft.rfftfreq(len(t), 1 / RATE)
    metal = np.fft.irfft(spectrum * (1 - 1 / (1 + (hz / 7500) ** 8)) / (1 + (hz / 15000) ** 8), len(t))
    metal = metal / np.max(np.abs(metal))
    return finish((0.35 * metal + noise(seconds, 7000, 14000)) * np.exp(-t / fade))


def shaker():
    # A soft "tss" that starts slowly, like little seeds that move.
    t = clock(0.12)
    return finish(noise(0.12, 4500, 11000) * np.sin(np.pi * np.minimum(t / 0.1, 1)) ** 2)


def tick():
    # A small wooden tick, like a clock or a tiptoe.
    t = clock(0.08)
    return finish(np.sin(2 * np.pi * 1150 * t) * np.exp(-t / 0.009) + 0.4 * np.sin(2 * np.pi * 2710 * t) * np.exp(-t / 0.005))


def crash(seconds=1.6):
    # A cymbal: bright noise that fades slowly.
    t = clock(seconds)
    return finish(noise(seconds, 3500, 13000) * (0.7 * np.exp(-t / 0.35) + 0.3 * np.exp(-t / 0.06)))


# ---------- Bass ----------

@lru_cache(maxsize=None)
def bouncy_bass(note, seconds):
    # Starts bright and closes fast: "bwop". This makes it bounce.
    hz = pitch(note)
    t = clock(seconds)
    cutoff = 130 + 1100 * np.exp(-t / 0.055)
    sound = 0.75 * saw(hz, seconds, cutoff) + 0.8 * np.sin(2 * np.pi * hz * t)
    return finish(drive(sound * np.exp(-t / (seconds * 0.9)), 1.5), 0.003, 0.03)


@lru_cache(maxsize=None)
def deep_bass(note, seconds):
    # A long, round, very deep note that starts with a small punch.
    hz = pitch(note)
    t = clock(seconds)
    sound = 0.6 * slide(hz * 2.1, hz, seconds, 45)
    # The same note one octave higher, because phones cannot play the lowest one.
    sound += 0.55 * slide(hz * 4.2, hz * 2, seconds, 45)
    return finish(drive(sound * np.exp(-t / (seconds * 0.75)), 2.8), 0.003, 0.05)


@lru_cache(maxsize=None)
def driving_bass(note, seconds):
    # A short, rough bass for fast music. Two saws that are slightly out of tune.
    hz = pitch(note)
    t = clock(seconds)
    cutoff = 220 + 1500 * np.exp(-t / 0.07)
    sound = saw(hz, seconds, cutoff) + 0.7 * saw(hz * 1.006, seconds, cutoff) + 0.7 * np.sin(2 * np.pi * hz * t)
    return finish(drive(sound * 0.7, 1.9), 0.003, 0.03)


# ---------- Melody ----------

@lru_cache(maxsize=None)
def pluck(note, seconds=0.5):
    # A playful, woody pluck, a little like a thumb piano.
    hz = pitch(note)
    t = clock(seconds)
    sound = np.sin(2 * np.pi * hz * t) * np.exp(-t / 0.15)
    sound += 0.42 * np.sin(2 * np.pi * hz * 2 * t) * np.exp(-t / 0.08)
    sound += 0.30 * np.sin(2 * np.pi * hz * 3.98 * t) * np.exp(-t / 0.035)
    sound += 0.13 * np.sin(2 * np.pi * hz * 9.1 * t) * np.exp(-t / 0.012)
    return finish(drive(sound, 1.2), 0.0015, 0.05)


@lru_cache(maxsize=None)
def piano(note, seconds=1.6):
    # Real piano strings are stiff, so their overtones are a little too high.
    # High overtones also fade faster. Each note has two strings.
    hz = pitch(note)
    t = clock(seconds)
    sound = np.zeros(len(t))
    for string in (0.9994, 1.0007):
        for n in range(1, 22):
            tone_hz = hz * string * n * np.sqrt(1 + 0.00035 * n * n)
            if tone_hz > 9000:
                break
            # The hammer hits the string at 1/8, so some overtones are weak.
            size = abs(np.sin(np.pi * n / 8.3)) / n**1.05
            fade = 0.9 / (1 + 0.28 * n)
            sound += size * np.sin(2 * np.pi * tone_hz * t + n) * np.exp(-t / fade)
    hammer = np.sin(2 * np.pi * 190 * t) * np.exp(-t / 0.012)
    return finish(drive(sound / np.max(np.abs(sound)) + 0.15 * hammer, 1.3), 0.002, 0.08)


@lru_cache(maxsize=None)
def stab(notes, seconds=0.3, bright=4200):
    # A short synth chord. "notes" is a group such as ("E4", "G4", "B4").
    # Every note is played three times, slightly out of tune, so it sounds wide.
    t = clock(seconds)
    cutoff = 350 + bright * np.exp(-t / 0.09)
    sound = sum(saw(pitch(note) * tune, seconds, cutoff) for note in notes for tune in (0.994, 1, 1.007))
    return finish(drive(sound / len(notes) * 0.6, 1.5) * np.exp(-t / (seconds * 0.6)), 0.002, 0.03)


# ---------- Effects for the build-up and the drop ----------

def riser(seconds):
    # Noise and a tone that climb higher and louder, so we feel: "something comes!"
    t = clock(seconds)
    way = t / seconds  # goes from 0 to 1
    air = np.zeros(len(t))
    # Four bands of noise take turns, from dark to bright.
    for i, (low, high) in enumerate([(300, 900), (900, 2400), (2400, 6000), (6000, 12000)]):
        air += noise(seconds, low, high) * np.exp(-(((way * 3.4 - i) / 0.9) ** 2))
    climb = np.sin(2 * np.pi * np.cumsum(180 * 2 ** (way * 2.5)) / RATE)
    return finish((air + 0.35 * climb) * way**1.8, 0.01, 0.004)


def boom(seconds=1.5):
    # The big hit at the drop: a falling deep tone and a cloud of dust.
    t = clock(seconds)
    deep = slide(120, 38, seconds, 9) * np.exp(-t / 0.45)
    dust = noise(seconds, 100, 1800) * np.exp(-t / 0.12)
    return finish(drive(deep + 0.4 * dust, 2), 0.001, 0.1)


# ---------- Soft instruments for the quiet beat ----------

@lru_cache(maxsize=None)
def felt_piano(note, seconds=3.0):
    # A warm piano with soft felt between the hammers and the strings:
    # few high overtones, a slow start, and a long ring.
    hz = pitch(note)
    t = clock(seconds)
    sound = np.zeros(len(t))
    for string in (0.9996, 1.0005):
        for n in range(1, 11):
            tone_hz = hz * string * n * np.sqrt(1 + 0.0003 * n * n)
            size = abs(np.sin(np.pi * n / 7.4)) / n**1.5 / np.sqrt(1 + (tone_hz / 1900) ** 4)
            fade = 1.5 / (1 + 0.45 * (n - 1)) * (260 / hz) ** 0.3
            sound += size * np.sin(2 * np.pi * tone_hz * t) * np.exp(-t / fade)
    felt = noise(seconds, 150, 700) * np.exp(-t / 0.014)
    return finish(sound / np.max(np.abs(sound)) + 0.05 * felt, 0.006, 0.4)


@lru_cache(maxsize=None)
def round_bass(note, seconds):
    # Like a double bass that is played with a finger. The overtones help small speakers.
    hz = pitch(note)
    t = clock(seconds)
    sound = np.sin(2 * np.pi * hz * t) + 0.5 * np.sin(4 * np.pi * hz * t) * np.exp(-t / 0.35)
    sound += 0.16 * np.sin(6 * np.pi * hz * t) * np.exp(-t / 0.15)
    return finish(sound * np.exp(-t / (seconds * 0.7)), 0.012, 0.12)


def brush(long=False):
    # A wire brush on a drum: short is a soft tap, long is a slow circle.
    seconds = 0.5 if long else 0.16
    t = clock(seconds)
    shape = np.sin(np.pi * t / seconds) ** 1.5 if long else np.minimum(t / 0.006, 1) * np.exp(-t / 0.04)
    return finish(noise(seconds, 1400, 6500) * shape)
