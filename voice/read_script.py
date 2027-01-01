# Reads a story's script.ts file, so the words are only written in one place.
import json
import subprocess

from settings import PROJECT_DIR


def read_script(story):
    path = PROJECT_DIR / "src" / "stories" / story / "script.ts"
    if not path.exists():
        raise SystemExit(f"There is no script file for the story '{story}'.")

    # Node.js can open TypeScript files. We ask it to print the script as JSON,
    # which is a simple text format that Python understands.
    code = "import(process.argv[1]).then(m => console.log(JSON.stringify(m.script)))"
    result = subprocess.run(
        ["node", "-e", code, path.as_uri()],
        capture_output=True,
        text=True,
        encoding="utf-8",
        check=True,
    )
    return json.loads(result.stdout)
