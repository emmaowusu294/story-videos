# Turns words into sound with Kokoro.
import numpy as np
from kokoro_onnx import Kokoro

from settings import MODELS_DIR


def load_kokoro():
    return Kokoro(
        str(MODELS_DIR / "kokoro-v1.0.onnx"),
        str(MODELS_DIR / "voices-v1.0.bin"),
    )


def speak(kokoro, text, voice, speed):
    # Voice names that start with "b" are British. The others we use are American.
    lang = "en-gb" if voice.startswith("b") else "en-us"
    return kokoro.create(text, voice=voice, speed=speed, lang=lang)


def silence(seconds, sample_rate):
    # Quiet sound is just a list of zeros.
    return np.zeros(int(seconds * sample_rate), dtype=np.float32)


def level(sound, target_db=-20.0):
    # Make every voice equally loud. "RMS" is the average loudness of the sound.
    rms = np.sqrt(np.mean(sound**2))
    gain = 10 ** (target_db / 20) / rms
    # Never let the loudest moment go above 0.95, or it would crackle.
    gain = min(gain, 0.95 / np.max(np.abs(sound)))
    return sound * gain
