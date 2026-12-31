"""Generate the recordings (audio/<id>.mp3) from mots.js and contenu.json.

Every item with an "id" and a "say" gets a recording; existing files are kept.

Usage: python tools/make_audio.py [--force]
Requires: pip install edge-tts
"""

import asyncio
import json
import re
import sys
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parent.parent
VOICE = "fr-FR-DeniseNeural"
RATE = "-15%"


def load_items() -> list[dict]:
    """Extract every {id, say} item from the JSON block of mots.js and from contenu.json."""
    src = (ROOT / "mots.js").read_text(encoding="utf-8")
    block = re.search(r"/\*JSON-START\*/(.*?)/\*JSON-END\*/", src, re.S).group(1)
    groups = list(json.loads(block).values())
    groups.append(json.loads((ROOT / "contenu.json").read_text(encoding="utf-8"))["words"])
    return [x for group in groups for x in group if "id" in x and "say" in x]


async def main(force: bool) -> None:
    out = ROOT / "audio"
    out.mkdir(exist_ok=True)
    items = load_items()
    for item in items:
        target = out / f"{item['id']}.mp3"
        if target.exists() and not force:
            continue
        await edge_tts.Communicate(item["say"], VOICE, rate=RATE).save(str(target))
        print(f"ok  {item['id']:<15} {item['say']}")
    print(f"{len(items)} recordings in {out}")


if __name__ == "__main__":
    asyncio.run(main("--force" in sys.argv))
