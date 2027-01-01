# The mixer: it puts sounds on the beat, adds swing and reverb,
# and balances the volume. Every beat in beats.py uses this.
import numpy as np
import soundfile as sf

from instruments import RATE

# Sounds go into four groups, so we can treat each group differently.
GROUPS = ("kick", "drums", "bass", "melody")


class Track:
    # One piece of music. Time is counted in bars and steps:
    # 1 bar = 4 beats = 16 steps.
    def __init__(self, bpm, bars, swing=0.0, tail=1.2):
        self.bpm = bpm
        self.beat = 60 / bpm  # seconds in one beat
        self.step = self.beat / 4  # seconds in one step
        self.swing = swing
        self.length = int((bars * 4 * self.beat + tail) * RATE)
        # Two rows for each group: the left and the right speaker.
        self.groups = {name: np.zeros((2, self.length)) for name in GROUPS}
        self.room = np.zeros((2, self.length))  # what we send to the reverb
        self.kicks = []  # when every kick starts
        self.silences = []  # when everything stops
        self.random = np.random.default_rng(5)

    def time(self, bar, step):
        # The time in seconds. Swing plays every second step a little late.
        # That is what makes a beat bounce instead of sounding like a robot.
        late = self.swing * self.step if step % 2 == 1 else 0
        return (bar * 16 + step) * self.step + late

    def play(self, group, sound, bar, step, volume, side=0.0, room=0.0, human=0.0):
        # side: -1 is left, 0 is the middle, 1 is right
        # room: how much reverb
        # human: small random changes in time and volume, like a real player
        at = self.time(bar, step)
        if human:
            at += self.random.uniform(0, 0.008) * human
            volume *= 1 + self.random.uniform(-0.2, 0.1) * human
        start = int(at * RATE)
        end = min(start + len(sound), self.length)
        if start >= self.length:
            return
        angle = (side + 1) * np.pi / 4
        both = np.outer([np.cos(angle), np.sin(angle)], sound[: end - start]) * volume * 1.414
        self.groups[group][:, start:end] += both
        self.room[:, start:end] += both * room
        if group == "kick":
            self.kicks.append(at)

    def silence(self, bar, step, steps):
        # Everything stops here, even the reverb.
        start = (bar * 16 + step) * self.step
        self.silences.append((start, start + steps * self.step))

    def duck(self, depth):
        # Turns bass and melody down for a moment at every kick.
        # This leaves space for the kick, and the music "breathes" with it.
        size = np.ones(self.length)
        shape = 1 - depth * np.exp(-np.arange(int(0.3 * RATE)) / RATE / 0.075)
        for at in self.kicks:
            start = int(at * RATE)
            end = min(start + len(shape), self.length)
            size[start:end] = np.minimum(size[start:end], shape[: end - start])
        return size

    def mix(self, room_seconds=0.9, duck=0.5, loudness=-14.0):
        # Joins all groups into the finished music.
        size = self.duck(duck)
        music = (
            self.groups["kick"]
            + self.groups["drums"]
            + self.groups["bass"] * size
            + self.groups["melody"] * (0.4 + 0.6 * size)
            + reverb(self.room, room_seconds) * (0.5 + 0.5 * size)
        )
        music = polish(music)
        for start, end in self.silences:
            # A fast fade (15 ms), then nothing until the drop.
            a, b = int(start * RATE), int(end * RATE)
            fade = int(0.015 * RATE)
            music[:, a : a + fade] *= np.linspace(1, 0, fade)
            music[:, a + fade : b] = 0
        # Fade out the last sound softly.
        end = int(0.6 * RATE)
        music[:, -end:] *= np.linspace(1, 0, end) ** 1.5
        return master(music, loudness)


def reverb(sound, seconds):
    # The echo of a room. We make a pretend room from noise that fades out,
    # and then every sound "rings" in it. Left and right are different, so it is wide.
    random = np.random.default_rng(11)
    count = int(seconds * 1.3 * RATE)
    t = np.arange(count) / RATE
    size = sound.shape[1] + count
    hz = np.fft.rfftfreq(size, 1 / RATE)
    # No deep sounds in the echo (they get muddy), and not too much hiss.
    colour = (1 - 1 / (1 + (hz / 280) ** 4)) / (1 + (hz / 5500) ** 2)
    result = np.zeros_like(sound)
    for side in range(2):
        room = random.normal(size=count) * np.exp(-6.9 * t / seconds)
        room[: int(0.012 * RATE)] = 0  # the echo starts a little later
        room /= np.sqrt(np.sum(room**2))
        wet = np.fft.irfft(np.fft.rfft(sound[side], size) * np.fft.rfft(room, size) * colour, size)
        result[side] = wet[: sound.shape[1]]
    return result


def measure_loudness(music):
    # About how loud people hear it. Ears notice high sounds more than deep ones.
    # This is a simple version of the LUFS scale. TikTok music is often near -14.
    count = music.shape[1]
    hz = np.fft.rfftfreq(count, 1 / RATE)
    ear = (1 / np.sqrt(1 + (38 / np.maximum(hz, 1)) ** 4)) * (1 + 0.58 / (1 + (1500 / np.maximum(hz, 1)) ** 4))
    heard = np.fft.irfft(np.fft.rfft(music, axis=1) * ear, count, axis=1)
    # Measure pieces of 0.4 seconds, and skip the silent ones.
    piece = int(0.4 * RATE)
    power = np.array([np.sum(np.mean(heard[:, i : i + piece] ** 2, axis=1)) for i in range(0, count - piece, piece // 4)])
    power = power[power > 1e-7]
    power = power[power > np.mean(power) * 0.1]
    return -0.691 + 10 * np.log10(np.mean(power))


def limit(music, top=0.89):
    # Turns the volume down just before a peak, so nothing crackles.
    # The result never goes above "top".
    peak = np.max(np.abs(music), axis=0)
    block = int(0.002 * RATE)
    blocks = int(np.ceil(len(peak) / block))
    peak = np.pad(peak, (0, blocks * block - len(peak))).reshape(blocks, block).max(axis=1)
    need = np.minimum(1, top / np.maximum(peak, 1e-9))
    # Look at the neighbours too, so the volume is already down when the peak comes.
    wide = np.pad(need, 2, mode="edge")
    need = np.min([wide[i : i + blocks] for i in range(5)], axis=0)
    # Go down at once, and come back up slowly (about 80 ms).
    gain = np.ones(blocks)
    now = 1.0
    for i, target in enumerate(need):
        now = min(target, now + (1 - now) * 0.025)
        gain[i] = now
    smooth = np.interp(np.arange(music.shape[1]) / block, np.arange(blocks) + 0.5, gain)
    return np.clip(music * smooth, -top, top)


def polish(music):
    # Removes rumble that nobody can hear, makes the lowest bass a little smaller,
    # and lifts the high sounds, so the music is clear on a phone.
    count = music.shape[1]
    hz = np.maximum(np.fft.rfftfreq(count, 1 / RATE), 1)
    low_cut = 1 / np.sqrt(1 + (30 / hz) ** 8)
    less_deep = 1 - 0.25 / (1 + (hz / 65) ** 4)
    brighter = 1 + 0.9 / (1 + (2600 / hz) ** 2)
    return np.fft.irfft(np.fft.rfft(music, axis=1) * low_cut * less_deep * brighter, count, axis=1)


def master(music, loudness):
    # Makes every finished beat equally loud, so it is fair to compare them.
    # The limiter makes it a bit quieter again, so we repeat this a few times.
    music = music / np.max(np.abs(music))
    gain = 1.0
    for _ in range(6):
        result = limit(np.tanh(music * gain * 0.9) / 0.9)
        gain *= 10 ** ((loudness - measure_loudness(result)) / 20)
    return result


def loudness_curve(sound, seconds=0.05):
    # How loud a sound is at every moment (0 = silent, 1 = the normal voice level).
    size = int(seconds * RATE)
    power = np.convolve(sound**2, np.ones(size) / size, mode="same")
    return np.minimum(np.sqrt(power) / 0.05, 1)


def put_under_voice(music, voice, gap_db=-20.0, voice_db=-28.0):
    # Makes space for the voice. The voice must always be easy to hear.
    # gap_db   = the volume of the music when nobody speaks
    # voice_db = the volume of the music while the voice speaks
    count = music.shape[1]
    voice = np.pad(voice, (0, max(count - len(voice), 0)))[:count]
    talking = loudness_curve(voice)
    # Go down quickly and a little early, and come back up slowly.
    block = int(0.01 * RATE)
    points = np.array([talking[i : i + block * 9].max() for i in range(0, count, block)])
    now, curve = points[0], []
    for point in points:
        now += (point - now) * (0.5 if point > now else 0.045)
        curve.append(now)
    amount = np.interp(np.arange(count) / block, np.arange(len(curve)), curve)
    # While the voice speaks, we also remove some of the tones that speech uses
    # (about 500 to 4000 hertz). The bass and the hi-hats can stay.
    hz = np.maximum(np.fft.rfftfreq(count, 1 / RATE), 1)
    dip = 1 - 0.5 * np.exp(-((np.log2(hz / 1500) / 1.5) ** 2))
    hollow = np.fft.irfft(np.fft.rfft(music, axis=1) * dip, count, axis=1)
    mixed = music * (1 - amount) + hollow * amount
    return mixed * 10 ** ((gap_db + (voice_db - gap_db) * amount) / 20)


def save(path, music):
    path.parent.mkdir(parents=True, exist_ok=True)
    sf.write(path, music.T, RATE, subtype="PCM_16")
