"""Bundle the offline demo without third-party dependencies."""
from pathlib import Path
import sys

root = Path(__file__).resolve().parent
page = (root / "src/index.html").read_text(encoding="utf-8")
for name in ("planner.js", "ui.js"):
    script = (root / "src" / name).read_text(encoding="utf-8")
    page = page.replace(f'<script src="{name}"></script>', f"<script>{script}</script>")
target = Path(sys.argv[1]) if len(sys.argv) > 1 else root / "wayline.html"
target.write_text(page, encoding="utf-8", newline="\n")
