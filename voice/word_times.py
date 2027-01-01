# Finds out WHEN each word is spoken.
# The spelling always comes from our script. Only the times come from faster-whisper.
import difflib
import re

from faster_whisper import WhisperModel

from settings import MODELS_DIR, WHISPER_MODEL


def load_whisper():
    return WhisperModel(
        WHISPER_MODEL, device="cpu", compute_type="int8", download_root=str(MODELS_DIR)
    )


def simple(word):
    # "Bucket." and "bucket" should count as the same word.
    word = re.sub(r"[^a-z0-9]", "", word.lower())
    return "ok" if word == "okay" else word  # two spellings of the same word


def find_word_times(whisper, sound_file, text, duration):
    words = text.split()
    parts, _ = whisper.transcribe(
        str(sound_file), language="en", word_timestamps=True
    )
    heard = [word for part in parts for word in part.words]

    # Match the script words with the words that faster-whisper heard.
    times = [None] * len(words)
    matcher = difflib.SequenceMatcher(
        None, [simple(w) for w in words], [simple(w.word) for w in heard], autojunk=False
    )
    for block in matcher.get_matching_blocks():
        for i in range(block.size):
            found = heard[block.b + i]
            times[block.a + i] = (found.start, found.end)
    matched = sum(t is not None for t in times)

    # If a word was not matched (for example "fifteen" heard as "15"),
    # share the empty time between its neighbours.
    i = 0
    while i < len(words):
        if times[i] is not None:
            i += 1
            continue
        last = i
        while last < len(words) and times[last] is None:
            last += 1
        start = times[i - 1][1] if i > 0 else 0.0
        end = times[last][0] if last < len(words) else duration
        step = max(end - start, 0) / (last - i)
        for n in range(i, last):
            times[n] = (start + step * (n - i), start + step * (n - i + 1))
        i = last

    result = [
        {"text": word, "start": round(float(a), 3), "end": round(float(b), 3)}
        for word, (a, b) in zip(words, times)
    ]
    return result, matched
