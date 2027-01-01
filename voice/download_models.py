# Downloads the Kokoro voice model (about 350 MB). You only need to run this once.
# It uses only tools that come with Python.
import hashlib
import urllib.request
from concurrent.futures import ThreadPoolExecutor

from settings import KOKORO_FILES, MODELS_DIR, RELEASE


def fingerprint(path):
    # Work out the SHA-256 fingerprint of a file.
    with open(path, "rb") as file:
        return hashlib.file_digest(file, "sha256").hexdigest()


def download(name):
    target = MODELS_DIR / name
    expected = KOKORO_FILES[name]

    # Skip the download if we already have a good copy.
    if target.exists() and fingerprint(target) == expected:
        return f"{name}: already here"

    # Download to a ".part" file first, so a broken download is never used.
    part = MODELS_DIR / (name + ".part")
    urllib.request.urlretrieve(RELEASE + name, part)
    if fingerprint(part) != expected:
        part.unlink()
        raise RuntimeError(f"{name} did not download correctly. Please try again.")
    part.replace(target)
    return f"{name}: downloaded and checked"


if __name__ == "__main__":
    MODELS_DIR.mkdir(exist_ok=True)
    # Download both files at the same time.
    with ThreadPoolExecutor() as pool:
        for message in pool.map(download, KOKORO_FILES):
            print(message)
