# The three fast beats. All melodies are our own. The soft beat D is in beat_soft.py.
#
# A beat is a list of bars. Every bar has a mood:
#   "start" = only a few instruments
#   "more"  = more instruments join
#   "push"  = even more drums, and the bass is stronger (only in beat A)
#   "rise"  = the build-up: a drum roll gets faster, then a short silence
#   "lift"  = a build-up without the silence at the end (only in beat A)
#   "quiet" = almost nothing: a soft clock, and air that leads to the drop (only in beat A)
#   "drop"  = everything plays, as big as possible
#   "end"   = one last hit
# "stops" are extra moments of silence: (beat, how many beats).
# A story can use its own list, so the same beat can fit any video.
import instruments as play
from beat_soft import beat_d
from mixer import Track


def drum_roll(track, bar, sound, volume, room=0.15):
    # Hits that get closer together and louder, for the first three beats.
    for step in (0, 2, 4, 6, 7, 8, 9, 10, 10.5, 11, 11.5):
        track.play("drums", sound, bar, step, volume * (0.35 + 0.65 * step / 12), room=room)


def rise(track, bar):
    # The rising noise fills three beats. The fourth beat is silent.
    track.play("melody", play.riser(track.beat * 3), bar, 0, 0.42, room=0.1)
    track.silence(bar, 12, 4)


def big_hit(track, bar):
    # The boom and the cymbal on the first beat of the drop.
    track.play("drums", play.boom(), bar, 0, 0.75)
    track.play("drums", play.crash(), bar, 0, 0.34, side=0.15, room=0.25)


def count_bars(moods):
    # The last hit is not a full bar. It only needs its own tail.
    return len([mood for mood in moods if mood != "end"])


def find_drop(moods):
    # The number of the first drop bar. Every melody starts again there,
    # so the drop feels like coming home.
    return moods.index("drop") if "drop" in moods else 0


def add_stops(track, stops):
    for beat, beats in stops:
        track.silence(0, beat * 4, beats * 4)


# ---------- Beat A: quirky hip-hop ----------

# (step, note) for two bars. The melody hops and then stumbles on purpose.
A_MELODY = [
    [(0, "C5"), (3, "A4"), (4, "C5"), (6, "D5"), (9, "F5"), (11, "D5"), (12, "C5"), (14, "G#4")],
    [(0, "A4"), (3, "D5"), (6, "C#5"), (7, "C5"), (10, "G4"), (12, "Bb4"), (13, "B4"), (14, "C5")],
]
# (step, note, how many steps long)
A_BASS = [
    [(0, "F2", 2), (3, "F3", 1), (6, "C2", 1.5), (8, "D2", 2), (11, "D3", 1), (14, "C2", 1.5)],
    [(0, "Bb1", 2), (3, "Bb2", 1), (6, "B1", 1.5), (8, "C2", 2), (11, "C3", 1), (13, "E2", 1), (14, "E2", 1.5)],
]


def beat_a(moods, stops=()):
    track = Track(bpm=105, bars=count_bars(moods), swing=0.26)
    kick, clap, snare = play.kick(54, 0.3), play.clap(), play.snare()
    hat, open_hat, shaker, tick = play.hat(), play.hat(True), play.shaker(), play.tick()

    for bar, mood in enumerate(moods):
        drop = mood == "drop"
        turn = (bar - find_drop(moods)) % 2  # 0 or 1: which half of the melody
        last = 12 if mood == "rise" else 16  # the silence starts at step 12

        if mood == "end":
            big_hit(track, bar)
            track.play("kick", kick, bar, 0, 0.9)
            track.play("bass", play.bouncy_bass("F2", 0.5), bar, 0, 0.6)
            for note, side in (("F4", -0.3), ("A4", 0), ("C5", 0.3), ("F5", 0)):
                track.play("melody", play.pluck(note, 0.8), bar, 0, 0.3, side, room=0.5)
            continue

        if mood == "quiet":
            for step in (4, 8):
                track.play("drums", tick, bar, step, 0.16, room=0.6)
            track.play("melody", play.riser(track.beat * 1.5), bar, 10, 0.3, room=0.2)
            continue

        if mood == "lift":
            for step in (0, 4, 8, 12):
                track.play("kick", kick, bar, step, 0.85)
            for step in (0, 2, 4, 6, 8, 9, 10, 11, 12, 12.5, 13, 13.5, 14, 14.5, 15, 15.5):
                track.play("drums", snare, bar, step, 0.16 + 0.018 * step, room=0.15)
            track.play("melody", play.riser(track.beat * 4), bar, 0, 0.42, room=0.1)

        # Melody: it always plays, and in the drop a higher copy joins it.
        for step, note in A_MELODY[turn]:
            if step < last:
                track.play("melody", play.pluck(note), bar, step, 0.42, -0.12, room=0.28, human=0.6)
                if drop:
                    higher = note[:-1] + str(int(note[-1]) + 1)
                    track.play("melody", play.pluck(higher), bar, step, 0.15, 0.45, room=0.45, human=0.6)

        # Bass
        if mood != "start":
            for step, note, steps in A_BASS[turn]:
                if step < last:
                    track.play("bass", play.bouncy_bass(note, steps * track.step), bar, step, {"drop": 0.62, "push": 0.55, "lift": 0.55}.get(mood, 0.42))

        # Short wooden ticks give the start its funny tiptoe feeling.
        if mood in ("start", "more", "push"):
            for step in (2, 6, 10, 14):
                track.play("drums", tick, bar, step, 0.2, 0.35, room=0.3, human=1)
        if mood == "push":
            track.play("drums", shaker, bar, 15, 0.1, -0.4)
            for step in (3, 10):
                track.play("kick", kick, bar, step, 0.6)
            for step in (4, 12):
                track.play("drums", snare, bar, step, 0.2, room=0.1)
            for step in range(1, 16, 2):
                track.play("drums", hat, bar, step, 0.1, 0.25, human=1)
                track.play("drums", shaker, bar, step, 0.08, -0.4, human=1)
        if mood in ("more", "push"):
            for step in (0, 8):
                track.play("kick", kick, bar, step, 0.6 if mood == "more" else 0.8)
            for step in (4, 12):
                track.play("drums", clap, bar, step, 0.34, room=0.2)
            for step in range(0, 16, 2):
                track.play("drums", hat, bar, step, 0.13, 0.25, human=1)

        if mood == "rise":
            for step in (0, 4, 8):
                track.play("kick", kick, bar, step, 0.7)
            drum_roll(track, bar, snare, 0.42)
            rise(track, bar)

        if drop:
            if moods[bar - 1] != "drop":
                big_hit(track, bar)
            for step in (0, 3, 7, 10) if turn else (0, 6, 7, 10):
                track.play("kick", kick, bar, step, 0.95)
            # The clap has a snare hidden under it, so it hits harder.
            for step in (4, 12):
                track.play("drums", clap, bar, step, 0.6, 0.05, room=0.28)
                track.play("drums", snare, bar, step, 0.3, room=0.12)
            track.play("drums", clap, bar, 15, 0.16, -0.4, room=0.3)  # a quiet extra clap
            for step in range(16):
                loud = 0.28 if step % 4 == 2 else 0.16
                track.play("drums", hat, bar, step, loud, 0.3, human=1)
                track.play("drums", shaker, bar, step, 0.09, -0.4, human=1)
            track.play("drums", open_hat, bar, 14, 0.18, 0.3)

    add_stops(track, stops)
    return track.mix(room_seconds=0.8, duck=0.45)


# ---------- Beat B: dark and sneaky ----------

B_MELODY = [
    [(0, "D3"), (3, "F3"), (6, "D3"), (8, "G#3"), (11, "G3"), (14, "C#3")],
    [(0, "D3"), (3, "A2"), (6, "Bb2"), (8, "F3"), (10, "E3"), (11, "Eb3"), (14, "C#3")],
]
B_BASS = [
    [(0, "D1", 5), (6, "D1", 1.5), (10, "F1", 4)],
    [(0, "Bb1", 5), (7, "Bb1", 2), (10, "A1", 5)],
]


def beat_b(moods, stops=()):
    track = Track(bpm=100, bars=count_bars(moods), swing=0.2)
    kick, snap, clap, tick = play.kick(46, 0.4, 0.8), play.snap(), play.clap(), play.tick()
    hat, open_hat, snare = play.hat(), play.hat(True), play.snare()

    for bar, mood in enumerate(moods):
        drop = mood == "drop"
        turn = (bar - find_drop(moods)) % 2
        last = 12 if mood == "rise" else 16

        if mood == "end":
            big_hit(track, bar)
            track.play("kick", kick, bar, 0, 0.9)
            track.play("bass", play.deep_bass("D1", 1.1), bar, 0, 0.7)
            for note, side in (("D2", -0.2), ("D3", 0.1), ("G#3", 0.3)):
                track.play("melody", play.piano(note), bar, 0, 0.4, side, room=0.5)
            continue

        # Low piano. In the drop the same notes also play one octave lower.
        for step, note in B_MELODY[turn]:
            if step < last:
                track.play("melody", play.piano(note, 1.1), bar, step, 0.5, -0.1, room=0.35, human=0.5)
                if drop:
                    lower = note[:-1] + str(int(note[-1]) - 1)
                    higher = note[:-1] + str(int(note[-1]) + 1)
                    track.play("melody", play.piano(lower, 0.8), bar, step, 0.22, -0.3, room=0.15, human=0.5)
                    track.play("melody", play.pluck(higher, 0.35), bar, step, 0.16, 0.45, room=0.6, human=0.5)

        # Finger snaps on beats 2 and 4, a little different left and right.
        for step in (4, 12):
            if step < last:
                size = 0.62 if drop else 0.5
                track.play("drums", snap, bar, step, size, -0.2, room=0.5)
                track.play("drums", play.snap(), bar, step, size * 0.5, 0.4, room=0.5, human=1)

        # A clock that ticks: somebody is waiting.
        for step in range(0, last, 2):
            track.play("drums", tick, bar, step, 0.15 if step % 4 else 0.09, 0.5, room=0.35, human=1)

        if mood in ("more", "rise"):
            for step, note, steps in B_BASS[turn]:
                if step < last:
                    track.play("bass", play.deep_bass(note, min(steps, last - step) * track.step), bar, step, 0.4)
            track.play("kick", kick, bar, 0, 0.6)
        if mood == "rise":
            drum_roll(track, bar, snap, 0.5, room=0.4)
            drum_roll(track, bar, snare, 0.18)
            rise(track, bar)

        if drop:
            if moods[bar - 1] == "rise":
                big_hit(track, bar)
            for step in (0, 6, 10) if turn else (0, 3, 10):
                track.play("kick", kick, bar, step, 0.95)
            for step, note, steps in B_BASS[turn]:
                track.play("bass", play.deep_bass(note, steps * track.step), bar, step, 0.62)
            # A clap and a snare under the snap make beats 2 and 4 heavy.
            for step in (4, 12):
                track.play("drums", clap, bar, step, 0.34, room=0.3)
                track.play("drums", snare, bar, step, 0.3, room=0.2)
            for step in range(0, 16, 2):
                track.play("drums", hat, bar, step, 0.34 if step % 4 else 0.2, 0.3, human=1)
            # A quick hat roll at the end of the bar.
            for step in (13.5, 14, 14.5):
                track.play("drums", hat, bar, step, 0.06 + 0.05 * (step - 13), -0.35)
            track.play("drums", open_hat, bar, 7, 0.13, 0.3)

    add_stops(track, stops)
    return track.mix(room_seconds=1.3, duck=0.5)


# ---------- Beat C: high energy ----------

# One chord and one bass note for every bar.
C_CHORDS = [
    (("E4", "G4", "B4", "D5"), "E2"),
    (("E4", "G4", "C5", "D5"), "C2"),
    (("D4", "G4", "B4", "E5"), "G1"),
    (("D4", "F#4", "A4", "E5"), "D2"),
]
C_STABS = [(0, 1.0), (3, 0.8), (6, 0.9), (9, 0.7), (11, 0.8), (14, 0.9)]


def beat_c(moods, stops=()):
    track = Track(bpm=120, bars=count_bars(moods), swing=0.1)
    kick, clap, snare = play.kick(52, 0.28, 1.5), play.clap(), play.snare()
    hat, open_hat, shaker = play.hat(), play.hat(True), play.shaker()

    for bar, mood in enumerate(moods):
        drop = mood == "drop"
        last = 12 if mood == "rise" else 16
        chord, low = C_CHORDS[(bar - find_drop(moods)) % 4]

        if mood == "end":
            big_hit(track, bar)
            track.play("kick", kick, bar, 0, 0.95)
            track.play("bass", play.driving_bass("E2", 0.5), bar, 0, 0.5)
            track.play("melody", play.stab(C_CHORDS[0][0], 0.7), bar, 0, 0.5, room=0.6)
            continue

        # Synth stabs: dark at the start, then brighter and brighter.
        bright = {"start": 1500, "more": 2300, "rise": 3400, "drop": 5600}[mood]
        for step, size in C_STABS:
            if step < last:
                length = 0.2 if mood != "drop" else 0.26
                volume = 0.45 if drop else 0.6  # the start has few instruments, so it is louder
                track.play("melody", play.stab(chord, length, bright), bar, step, volume * size, -0.2, room=0.3)
                if drop:
                    # A thinner copy on the right, one octave higher.
                    top = tuple(n[:-1] + str(int(n[-1]) + 1) for n in chord[:3])
                    track.play("melody", play.stab(top, 0.16, bright), bar, step, 0.14 * size, 0.55, room=0.4)

        # Kick on every beat. It is softer before the drop.
        if mood != "rise":
            for step in (0, 4, 8, 12):
                track.play("kick", kick, bar, step, {"start": 0.45, "more": 0.65, "drop": 1.0}[mood])
        if mood == "more":
            for step in (4, 12):
                track.play("drums", clap, bar, step, 0.3, room=0.25)

        # Fast hats all the time, louder in the drop.
        size = {"start": 0.16, "more": 0.19, "rise": 0.2, "drop": 0.28}[mood]
        for step in range(last):
            track.play("drums", hat, bar, step, size * (1 if step % 4 == 2 else 0.6), 0.25, human=0.8)

        if mood == "rise":
            for step in (0, 4, 8):
                track.play("kick", kick, bar, step, 0.75)
            drum_roll(track, bar, snare, 0.5)
            rise(track, bar)

        if drop:
            if moods[bar - 1] == "rise":
                big_hit(track, bar)
            for step in (4, 12):
                track.play("drums", clap, bar, step, 0.55, room=0.25)
                track.play("drums", snare, bar, step, 0.34, room=0.1)
            # Open hats between the kicks: "boom-tss-boom-tss".
            for step in (2, 6, 10, 14):
                track.play("drums", open_hat, bar, step, 0.25, -0.2, room=0.08)
            for step in range(16):
                track.play("drums", shaker, bar, step, 0.08, -0.5, human=1)
            # The bass plays between the kicks, and jumps an octave at the end.
            high = low[:-1] + str(int(low[-1]) + 1)
            for step in (2, 3, 6, 7, 10, 11, 14, 15):
                note = high if step in (7, 15) else low
                track.play("bass", play.driving_bass(note, track.step * 0.95), bar, step, 0.6)
            # A small snare fill before the last hit.
            if bar + 1 < len(moods) and moods[bar + 1] == "end":
                for step in (13, 14, 15):
                    track.play("drums", snare, bar, step, 0.2 + 0.06 * (step - 13), room=0.15)

    add_stops(track, stops)
    return track.mix(room_seconds=0.7, duck=0.6)


BEATS = {"a": beat_a, "b": beat_b, "c": beat_c, "d": beat_d}
