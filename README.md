# Story videos

Short vertical story videos for TikTok, made with code. A stick man tells the story, an AI voice speaks, and the words appear on screen in time with the voice.

Everything is free and runs on your own computer. There are no paid services and no API keys.

<img src="docs/the-bucket.png" alt="A bucket full of blue water with an orange hole near the bottom" width="270">

**The first video: "The Bucket".** A man carries water home every day, but the bucket is always half empty. He blames the road. He never looks down.

**"Intro".** The first video on the channel. It is fast, and every cut lands on a beat of the music.

**"Spotlight".** Why we think that everybody looks at us. It plays in a small town at night.

**"Knock".** Small ways we ask for attention, and what happens when nobody answers. It is slow, warm and a little sad.

## How it works

1. Each story has one script file with all the words and settings.
2. Python reads the script and makes the voice with Kokoro, one sound file per scene.
3. faster-whisper finds the time of every spoken word, for the captions.
4. Python can also make the music. It puts the key words on a beat and turns the music down while the voice speaks.
5. Remotion draws the scenes as SVG and saves the video. The voice decides how long each scene is.

## What you need

- [Node.js](https://nodejs.org) 24 or newer (Python also uses it to read the script file)
- [Python](https://www.python.org) 3.10 to 3.14
- About 1 GB of free space for the packages and the AI models

## Set up

These commands are for Windows PowerShell. On Mac or Linux, write `voice/.venv/bin/python` instead of `voice/.venv/Scripts/python`.

```powershell
npm install
python -m venv voice/.venv
voice/.venv/Scripts/python -m pip install -r voice/requirements.txt
```

The AI models and the sound files are not in this repository. Download and make them like this:

```powershell
# Download the Kokoro voice model (about 350 MB, only once)
voice/.venv/Scripts/python voice/download_models.py

# Make the voice and the word times for "The Bucket"
voice/.venv/Scripts/python voice/make_voice.py bucket

# Make all the sound effects
voice/.venv/Scripts/python voice/make_sounds.py

# Make the voice for "Intro", and then its music (in this order)
voice/.venv/Scripts/python voice/make_voice.py intro
voice/.venv/Scripts/python music/make_music.py intro

# The same for "Spotlight"
voice/.venv/Scripts/python voice/make_voice.py spotlight
voice/.venv/Scripts/python music/make_music.py spotlight

# The same for "Knock"
voice/.venv/Scripts/python voice/make_voice.py knock
voice/.venv/Scripts/python music/make_music.py knock
```

The first time you make a voice, faster-whisper also downloads its own small model (about 150 MB).

## Preview

```powershell
npm run dev
```

This opens Remotion Studio in your browser. You can play the video and jump to any moment.

To save one still picture from each scene in `out/stills/`:

```powershell
node tools/stills.mjs the-bucket bucket
```

## Render

```powershell
npm run render:bucket
npm run render:intro
npm run render:spotlight
npm run render:knock
```

The finished videos are `out/the-bucket.mp4`, `out/intro.mp4`, `out/spotlight.mp4` and `out/knock.mp4`: 1080 x 1920, 30 frames per second, H.264 and AAC.

### Loudness

`render:spotlight` and `render:knock` use `tools/render.mjs`. New videos should use it, too. It renders the video and then raises the finished sound as one, so the balance between voice, music and effects stays the same. A gentle limiter stops the sound from crackling. This step needs [FFmpeg](https://ffmpeg.org).

The target is in `tools/sound-settings.mjs`: -14 LUFS, and no peak above -1 dBTP. To only measure a file:

```powershell
node tools/loud.mjs out/intro.mp4
```

To render only a part of a video, write the frames and a name for the file:

```powershell
node tools/render.mjs spotlight 0-393 spotlight-part
```

## Channel pictures

```powershell
npm run brand
```

This saves three profile pictures, the banner and a preview image in `out/brand/`.

## Covers

```powershell
npm run cover intro
```

This saves the cover of one story in `out/covers/` (1080 x 1920). Write `all` instead of a name to save every cover and a preview of the TikTok grid.

To add a cover, copy `src/stories/intro/cover.tsx` to your story folder, draw a new big picture, and add one line in `src/covers.ts`. The title, the glow and the question mark come from `src/shared/Cover.tsx`.

## Add a new story

1. Make a folder in `src/stories/`, for example `src/stories/kite/`.
2. Copy `script.ts` from the bucket story. Change the `slug` to `kite`, then change the words and settings.
3. To hear different voices first, run `voice/.venv/Scripts/python voice/make_samples.py kite`.
4. Make the voice: `voice/.venv/Scripts/python voice/make_voice.py kite`.
5. Draw your scenes in `src/stories/kite/scenes/`. Use the parts in `src/shared/`.
6. Join the scenes in `src/stories/kite/index.tsx`, like the bucket story does.
7. Add a `<Composition>` for the new story in `src/Root.tsx`.
8. Add a command like `render:spotlight` in `package.json`.

To add quiet music, put a file in `public/music/` and set `music` in the script file.

## Music made with code

There are three fast beats in `music/beats.py`: A (quirky hip-hop), B (dark and sneaky) and C (high energy). To listen to them:

```powershell
voice/.venv/Scripts/python music/make_samples.py
```

Beat D, in `music/beat_soft.py`, is slow and soft, with piano and brushes. "Knock" uses it.

To use one in a story, look at `src/stories/intro/script.ts`:

- `bpm` is the speed of the music. Every scene then starts on a beat.
- `onBeat` lists the words that must land on a beat.
- `music.moods` says how strong the music is in every bar, for example `more`, `quiet` or `drop`.
- `music.stops` are moments of silence.

Make the voice first, then run `music/make_music.py` with the name of the story.

## Folders

| Folder | What is inside |
|---|---|
| `src/shared/` | The stick man, bucket, water, captions, camera and sounds. Every story can use them. |
| `src/shared/effects/` | Camera shake, zoom punch, whip pan, impact ring, particles and big slamming words. |
| `src/shared/town/` | The night town: houses, rooftops, street lamps, steps, spotlights, rooms and the crowd. |
| `src/brand/` | The profile pictures and the banner for the channel. |
| `src/stories/bucket/` | The script and the 16 scenes of "The Bucket". |
| `src/stories/intro/` | The script and the 6 scenes of "Intro". |
| `src/stories/spotlight/` | The script and the 9 scenes of "Spotlight". |
| `src/stories/knock/` | The script and the 10 scenes of "Knock". |
| `music/` | The beat maker: instruments, mixer and the four beats. |
| `voice/` | The Python code for the voice, the word times and the sounds. |
| `tools/` | Small tools that render videos, set the loudness, and save still pictures, covers and the channel pictures. |
| `public/fonts/` | The font and its licence. |
| `out/` | Finished videos (not on GitHub). |

## Outside sounds

There are none. All the music and sound effects are made by the code in `music/` and `voice/make_sounds.py`. If a sound from another person is added later, its name, link and licence will be listed here.

## Copyright

The code, the story scripts and the videos belong to me, [emmaowusu294](https://github.com/emmaowusu294). All rights are reserved. Please ask me before you use them.

## Licences of the tools

These tools and the font are made by other people and have their own licences.

| Tool | Licence |
|---|---|
| [Remotion](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md) | Remotion License. Free for individuals, non-profits and companies with up to 3 employees. Bigger companies need a paid licence. |
| [kokoro-onnx](https://github.com/thewh1teagle/kokoro-onnx) | MIT |
| [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) model and voices | Apache 2.0 |
| espeak-ng and phonemizer (used by kokoro-onnx) | GPL 3.0 |
| [faster-whisper](https://github.com/SYSTRAN/faster-whisper) | MIT |
| [Poppins](https://fonts.google.com/specimen/Poppins) font | SIL Open Font License 1.1, see [`public/fonts/Poppins-OFL.txt`](public/fonts/Poppins-OFL.txt) |
