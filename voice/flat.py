# Makes one word sound flat and bored: its melody almost disappears.
# The voice is cut into tiny pieces (one for every swing of the voice),
# and the pieces are put together again with an equal distance between them.
import numpy as np


def find_pitch(sound, rate, at):
    # How long one swing of the voice is at this moment, in samples. 0 means: no clear tone.
    size = int(0.045 * rate)
    part = sound[max(at - size // 2, 0) : at + size // 2]
    if len(part) < size // 2 or np.sqrt(np.mean(part**2)) < 0.015:
        return 0
    part = part - part.mean()
    same = np.correlate(part, part, "full")[len(part) - 1 :]
    low, high = int(rate / 220), int(rate / 65)
    best = low + int(np.argmax(same[low:high]))
    return best if same[best] > 0.45 * same[0] else 0


def make_flat(sound, rate, start, end, hz=(99, 92)):
    # "start" and "end" are the word, in seconds. "hz" is the new pitch at its start and its end.
    first, last = int(start * rate), min(int(end * rate), len(sound))
    hop = int(0.005 * rate)
    places = np.arange(first, last, hop)
    swings = np.array([find_pitch(sound, rate, p) for p in places])
    # Take the longest part with a clear tone ("nai"). The "s" stays as it is.
    runs, run = [], []
    for i, swing in enumerate(swings):
        if swing:
            run.append(i)
        elif run and i - run[-1] > 3:
            runs.append(run)
            run = []
    run = max([*runs, run], key=len)
    if len(run) < 10:
        return sound
    swing_at = lambda p: np.interp(p, places[run], swings[run])  # noqa: E731
    a, b = places[run[0]], places[run[-1]]

    # Mark the highest point of every swing.
    marks = [a + int(np.argmax(sound[a : a + int(swing_at(a))]))]
    while marks[-1] + swing_at(marks[-1]) < b:
        swing = swing_at(marks[-1])
        low, high = int(marks[-1] + swing * 0.8), int(marks[-1] + swing * 1.2)
        marks.append(low + int(np.argmax(sound[low:high])))
    marks = np.array(marks)

    # Put the pieces at their new places.
    new, weight = np.zeros(len(sound)), np.zeros(len(sound))
    place = float(marks[0])
    while place < marks[-1]:
        mark = marks[np.argmin(np.abs(marks - place))]
        half = int(swing_at(mark))
        shape = np.hanning(2 * half + 1)
        to = int(place) - half
        new[to : to + len(shape)] += sound[mark - half : mark + half + 1] * shape
        weight[to : to + len(shape)] += shape
        # The word before it is higher, so we slide down for a short moment.
        slide = np.clip((place - a) / (0.08 * rate), 0, 1)
        goal = np.interp(place, [a, b], hz)
        place += rate / (goal * slide + rate / swing_at(a) * (1 - slide))
    new = new / np.maximum(weight, 0.5)

    # Blend softly from the old sound to the new one, and back.
    amount = np.interp(np.arange(len(sound)), [marks[0], marks[0] + hop * 2, marks[-1] - hop * 2, marks[-1]], [0, 1, 1, 0])
    return (sound * (1 - amount) + new * amount).astype(np.float32)
