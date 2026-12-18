#!/usr/bin/env bash
# One script to preview, check and publish the portfolio.
#
#   ./scripts/publish.sh preview            Serve the site at http://localhost:8000
#   ./scripts/publish.sh check              Verify every local file the pages reference exists
#   ./scripts/publish.sh "What changed"     Check, commit everything, push to main (GitHub Pages deploys)
#
# Run it from anywhere inside the repository.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"

check() {
  python3 - <<'PY'
import re, pathlib, sys
missing = []
for page in ["index.html", "frontline.html", "security.html"]:
    html = pathlib.Path(page).read_text()
    for ref in re.findall(r'(?:src|href)="([^"#?]+)"', html):
        if ref.startswith(("http", "mailto:", "data:")) or ref.endswith(".html") and pathlib.Path(ref).exists():
            continue
        if not pathlib.Path(ref.lstrip("./")).exists():
            missing.append(f"{page}: {ref}")
    for ref in re.findall(r'"(\./assets/[^"]+)"', html):  # import map entries
        if not pathlib.Path(ref[2:]).exists():
            missing.append(f"{page}: {ref}")
for js in pathlib.Path("assets/js").glob("*.js"):
    for ref in re.findall(r"'(assets/[^']+\.(?:glb|js|wasm))'", js.read_text()):
        if not pathlib.Path(ref).exists():
            missing.append(f"{js}: {ref}")
if missing:
    print("Missing files:\n  " + "\n  ".join(missing)); sys.exit(1)
print("All referenced files exist.")
PY
}

case "${1:-}" in
  "" )
    sed -n '2,8p' "$0"; exit 1 ;;
  preview )
    echo "Serving on http://localhost:8000 (Ctrl+C to stop)"
    python3 -m http.server 8000 ;;
  check )
    check ;;
  * )
    check
    branch="$(git rev-parse --abbrev-ref HEAD)"
    if [ "$branch" != "main" ]; then
      echo "You're on '$branch'. Switch to main first (git switch main), or push this branch and open a pull request."; exit 1
    fi
    git add -A
    if git diff --cached --quiet; then echo "Nothing to publish."; exit 0; fi
    git status --short
    git commit -m "$1"
    git pull --rebase origin main
    git push origin main
    echo "Published. GitHub Pages updates in a minute or two: https://pgpguru.github.io/" ;;
esac
