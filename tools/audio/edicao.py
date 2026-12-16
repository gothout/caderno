"""A mesma ordem dos volumes usada na biblioteca e nos livros em MP3."""
import json
from pathlib import Path


def volumes(index: Path):
    yield from json.loads(index.read_text(encoding="utf8"))
    pages = []
    for volume in sorted(index.parent.glob("traducoes-*.json")):
        pages.extend(json.loads(volume.read_text(encoding="utf8")))
    if index.parent.name == "javascript" and pages:
        data = json.loads((index.parent / "fontes.json").read_text(encoding="utf8"))
        order = [url for section in data["sections"].values() for url in section]
        pages.sort(key=lambda item: order.index(item["source"]))
    yield from pages
