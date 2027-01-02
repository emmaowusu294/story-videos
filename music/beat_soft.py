# Beat D: soft piano, brushes and a round bass, at 80 BPM. The melody is our own.
# It is for quiet and sad stories, so it has its own moods:
#   "soft"   = piano and very light brushes
#   "more"   = the bass and more brushes join
#   "thin"   = the instruments go away, one after the other
#   "silent" = nothing
#   "warm"   = the piano comes back, fuller and higher
#   "last"   = one last chord that rings
import instruments as play
from mixer import Track

# For every bar: the bass note, the notes of the chord, and the melody (step, note).
SAD = [
    ("D2", ("A3", "C4", "F4"), [(4, "E5"), (7, "D5"), (10, "A4")]),
    ("Bb1", ("F3", "A3", "D4"), [(4, "D5"), (10, "C5"), (13, "A4")]),
    ("F2", ("A3", "C4", "E4"), [(4, "C5"), (7, "D5"), (10, "G4")]),
    ("C2", ("G3", "A3", "E4"), [(6, "G4"), (10, "A4")]),
]
WARM = [
    ("F2", ("A3", "C4", "G4"), [(0, "C5"), (4, "F5"), (7, "G5"), (10, "A5")]),
    ("Bb1", ("F3", "D4", "A4"), [(0, "G5"), (4, "F5"), (8, "D5"), (11, "E5")]),
]
LAST = ("F2", ("F3", "C4", "A4", "C5"))


def chord(track, bar, notes, volume, first=0):
    # The notes start one after the other, like a slow hand.
    for i, note in enumerate(notes):
        track.play("melody", play.felt_piano(note), bar, first + i * 0.35, volume, -0.25 + i * 0.16, room=0.35, human=0.6)


def beat_d(moods, stops=()):
    track = Track(bpm=80, bars=len(moods), swing=0.14)
    warm_from = moods.index("warm") if "warm" in moods else 0
    thin_from = moods.index("thin") if "thin" in moods else 0

    for bar, mood in enumerate(moods):
        if mood == "silent":
            continue

        if mood == "last":
            low, notes = LAST
            chord(track, bar, notes, 0.34)
            track.play("melody", play.felt_piano("F5", 4), bar, 2, 0.26, 0.2, room=0.6)
            track.play("bass", play.round_bass(low, 3), bar, 0, 0.4)
            continue

        warm = mood == "warm"
        low, notes, melody = WARM[(bar - warm_from) % 2] if warm else SAD[(bar - 1) % 4]
        # In the thin bars, everything gets weaker.
        size = 0.75 - 0.25 * (bar - thin_from) if mood == "thin" else 1

        chord(track, bar, notes, 0.3 * size)
        if mood != "thin":
            chord(track, bar, notes[1:], 0.17, first=8)
        for step, note in melody if mood != "thin" else melody[:1]:
            track.play("melody", play.felt_piano(note), bar, step, 0.34 * size, 0.1, room=0.5, human=0.6)
            if warm:
                # The same melody one octave lower makes it full and warm.
                track.play("melody", play.felt_piano(note[:-1] + str(int(note[-1]) - 1)), bar, step, 0.18, -0.15, room=0.4, human=0.6)

        if mood in ("more", "warm"):
            track.play("bass", play.round_bass(low, track.beat * 2.4), bar, 0, 0.42)
            track.play("bass", play.round_bass(low, track.beat * 1.2), bar, 10, 0.24)
        if mood != "thin":
            # Brushes: slow circles, and soft taps on beats 2 and 4.
            for step in (0, 8):
                track.play("drums", play.brush(True), bar, step, 0.035, -0.3, human=1)
            for step in (4, 12):
                track.play("drums", play.brush(), bar, step, 0.075, 0.2, room=0.2, human=1)
            if mood != "soft":
                for step in (6, 14, 15):
                    track.play("drums", play.brush(), bar, step, 0.03, 0.35, human=1)

    for beat, beats in stops:
        track.silence(0, beat * 4, beats * 4)
    return track.mix(room_seconds=1.8, duck=0)
