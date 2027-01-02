# Puts the sentences of a scene on the beat of the music.
# We cannot move the music, so we change the short pauses between the sentences.
import re

import numpy as np

from flat import make_flat
from speak import level, silence, soften, speak
from word_times import find_word_times, simple

SHORTEST_PAUSE = 0.12  # seconds between two sentences
COMMA_PAUSE = 0.04  # seconds after a comma


def trim(sound, rate):
    # Cuts off the quiet parts at the start and the end.
    loud = np.where(np.abs(sound) > 0.012)[0]
    start = max(loud[0] - int(0.03 * rate), 0)
    return sound[start : loud[-1] + int(0.08 * rate)]


def quietest(sound, rate, start, end):
    # The moment (in seconds) where the sound is quietest.
    size = int(0.02 * rate)
    places = range(int(start * rate), int(end * rate), size // 4)
    return (min(places, key=lambda i: np.sum(sound[i : i + size] ** 2)) + size / 2) / rate


def skip_silence(sound, rate, words, keep_spoken=False):
    # Sometimes the silence before a word is counted as a part of the word.
    # Then its caption comes too early. So we move the start to the real sound.
    size = int(0.01 * rate)
    quiet = [np.sqrt(np.mean(sound[i : i + size] ** 2)) < 0.012 for i in range(0, len(sound) - size, size)]
    for word in words:
        first, last = int(word["start"] * 100), min(int(word["end"] * 100) + 5, len(quiet))
        run = 0
        spoken = 0  # how long we already hear the word itself
        for i in range(max(first - 5, 0), last):
            if quiet[i]:
                run += 1
                continue
            # 0.12 seconds of silence is a real pause, and not only a soft letter.
            # With "keep_spoken": if we already heard the word, this silence comes after it.
            if run >= 12 and i > first and not (keep_spoken and spoken >= 8):
                word["start"] = i / 100
                word["end"] = max(word["end"], word["start"] + 0.1)
            run = 0
            spoken += i >= first


def speak_on_beat(kokoro, whisper, scene, script, sound_file, write):
    beat = 60 / script["bpm"]
    wanted = [simple(word) for word in scene.get("onBeat", [])]

    # Step 1: speak every sentence alone, and make them all equally loud.
    # A sentence can also end with a quotation mark.
    texts = re.split(r'(?:(?<=[.?!])|(?<=[.?!]"))\s+', scene["voice"])
    parts = []
    for text in texts:
        sound, rate = speak(kokoro, text, script["voice"], script["speed"], script.get("say"))
        if script.get("softVoice"):
            sound = soften(sound, rate)
        parts.append(trim(sound, rate))
    loudness = level(np.concatenate(parts))
    parts = np.split(loudness, np.cumsum([len(p) for p in parts])[:-1])

    # Step 2: join them with a normal pause, and find the time of every word.
    gap = silence(0.3, rate)
    draft = np.concatenate([piece for part in parts for piece in (part, gap)])
    write(sound_file, draft, rate)
    words, matched = find_word_times(whisper, sound_file, scene["voice"], len(draft) / rate)
    if script.get("exactWords"):
        skip_silence(draft, rate, words, script.get("keepSpoken", False))
    for word in words:
        # These words sound flat and bored.
        if simple(word["text"]) in [simple(flat) for flat in scene.get("flat", [])]:
            draft = make_flat(draft, rate, word["start"], word["end"] + 0.1)

    # Step 3: a comma before an on-beat word is a good place to cut, too.
    pieces = []  # (sound, its words, where it is in the draft, the shortest pause before it)
    old_start = 0.0
    first = 0
    for text, part in zip(texts, parts):
        mine = words[first : first + len(text.split())]
        begin = old_start
        pause = SHORTEST_PAUSE
        group = []
        for word in mine:
            if group and group[-1]["text"].endswith(",") and simple(word["text"]) in wanted:
                # Cut in the quietest moment between the two words.
                cut = quietest(draft, rate, word["start"] - 0.3, word["start"] + 0.05)
                pieces.append((draft[int(begin * rate) : int(cut * rate)], group, begin, pause))
                begin, group, pause = cut, [], COMMA_PAUSE
            group.append(word)
        end = old_start + len(part) / rate
        pieces.append((draft[int(begin * rate) : int(end * rate)], group, begin, pause))
        old_start = end + len(gap) / rate
        first += len(mine)

    # Step 4: give every piece its final place.
    # The first sentence also gets the shortest pause, so we take it away here.
    final = silence(max(scene.get("pauseBefore", 0) - SHORTEST_PAUSE, 0), rate)
    for part, mine, old_start, pause in pieces:
        # Take away the quiet edges first, so we can also make a pause shorter.
        loud = np.where(np.abs(part) > 0.012)[0]
        skip = max(loud[0] - int(0.02 * rate), 0)
        part = part[skip : loud[-1] + int(0.05 * rate)]
        old_start += skip / rate
        place = len(final) / rate + (pause if len(final) else 0)
        for word in mine:
            if simple(word["text"]) in wanted:
                # Wait until this word falls on the next beat.
                inside = word["start"] - old_start
                place = np.ceil((place + inside) / beat - 0.06) * beat - inside
                break
        final = np.concatenate([final, silence(max(place - len(final) / rate, 0), rate), part])
        for word in mine:
            for side in ("start", "end"):
                word[side] = round(max(word[side] - old_start + place, 0), 3)
    write(sound_file, final, rate)
    return words, matched, len(final) / rate
