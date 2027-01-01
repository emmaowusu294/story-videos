# Folder names and links used by all the voice code.
from pathlib import Path

VOICE_DIR = Path(__file__).resolve().parent
PROJECT_DIR = VOICE_DIR.parent
MODELS_DIR = VOICE_DIR / "models"
SAMPLES_DIR = VOICE_DIR / "samples"

# The Kokoro files. The long code (SHA-256) is a fingerprint:
# it proves that the download is complete and was not changed.
RELEASE = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.1/"
KOKORO_FILES = {
    "kokoro-v1.0.onnx": "beb0d1848dee9a49da392cc3df26958d46cfa35d321edf434f52949153f0df3a",
    "voices-v1.0.bin": "bca610b8308e8d99f32e6fe4197e7ec01679264efed0cac9140fe9c29f1fbf7d",
}

# The faster-whisper model. "base.en" is small, and only knows English.
WHISPER_MODEL = "base.en"
