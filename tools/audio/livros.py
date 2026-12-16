#!/usr/bin/env python3
"""Reúna os episódios de cada trilha em um MP3 com capítulos ID3."""

import argparse
import hashlib
import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

from imageio_ffmpeg import get_ffmpeg_exe

import gerar

TITLES = {"laravel": "Laravel Go", "go": "Go", "html": "HTML", "css": "CSS",
          "javascript": "JavaScript", "vue": "Vue.js"}


def ffmpeg(*args):
    return subprocess.check_output([get_ffmpeg_exe(), "-nostdin", "-v", "error", "-xerror", *args])


def chapter(title, start, end):
    title = re.sub(r"([\\=;#\n])", r"\\\1", title)
    return f"[CHAPTER]\nTIMEBASE=1/1000\nSTART={start}\nEND={end}\ntitle={title}\n"


def validate(path, chapters, checksum):
    # Leia o MP3 inteiro, inclusive as transições, e confira os capítulos gravados.
    result = ffmpeg("-copyts", "-i", path, "-map", "0:a", "-f", "null", "-",
                    "-f", "ffmetadata", "-").decode()
    if result[result.find("[CHAPTER]"):] != chapters:
        raise ValueError("Os capítulos gravados divergem do índice.")
    audio_hash = ffmpeg("-i", path, "-map", "0:a", "-c", "copy", "-f", "hash", "-").decode()
    if audio_hash.strip() != "SHA256=" + checksum:
        raise ValueError("Os quadros de áudio diferem dos episódios de origem.")


def assemble(track, destination, manifest, integral=False):
    files = ["ffconcat version 1.0"]
    chapters = []
    start = 0
    checksum = hashlib.sha256()
    for key, _, meta in gerar.lessons({track}):
        if ("/integra-" in key) != integral:
            continue
        path = gerar.OUT / (key + ".mp3")
        frames = ffmpeg("-i", path, "-map", "0:a", "-c", "copy", "-f", "data", "-")
        checksum.update(frames)
        # A 32 kbit/s constantes, cada milissegundo ocupa 4 bytes, sem o ID3.
        # A duração do PCM no manifesto exclui o preenchimento final de cada MP3.
        duration, rest = divmod(len(frames), 4)
        if rest or abs(duration - manifest[key]["duration"] * 1000) > 100:
            raise ValueError(f"{key} não tem a duração esperada a 32 kbit/s.")
        quoted = path.as_posix().replace("'", "'\\''")
        files += [f"file '{quoted}'", f"duration {duration / 1000:.3f}"]
        chapters.append(chapter(meta["title"], start, start + duration))
        start += duration

    if not chapters:
        raise ValueError("Este volume ainda não tem páginas em " + track)
    name = ("documentacao-" if integral else "caderno-") + track + ".mp3"
    with tempfile.TemporaryDirectory(dir=destination) as temp:
        tmp = Path(temp)
        playlist, tags, result = tmp / "lista.ffconcat", tmp / "livro.txt", tmp / name
        playlist.write_text("\n".join(files) + "\n", encoding="utf8")
        metadata = (";FFMETADATA1\ntitle=Caderno • " + TITLES.get(track, track) + (" • Páginas na íntegra" if integral else "")
                    + "\nalbum=Caderno\nartist=Caderno • Kokoro Santa\n")
        tags.write_text(metadata + "".join(chapters), encoding="utf8")
        ffmpeg("-f", "concat", "-safe", "0", "-i", playlist, "-f", "ffmetadata", "-i", tags,
               "-map", "0:a", "-map_metadata", "1", "-map_chapters", "1",
               "-c:a", "copy", "-id3v2_version", "4", result)
        validate(result, "".join(chapters), checksum.hexdigest())
        result.replace(destination / name)

    hours, remainder = divmod(start // 1000, 3600)
    print(f"{destination / name} • {len(chapters)} capítulos • "
          f"{hours:02}:{remainder // 60:02}:{remainder % 60:02}", flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("trilhas", nargs="*", help="Identificadores das trilhas. O padrão inclui todas.")
    parser.add_argument("--destino", type=Path, default=Path("/tmp/caderno-release"))
    parser.add_argument("--integral", action="store_true", help="Reunir só as traduções integrais das páginas.")
    args = parser.parse_args()
    known = sorted(path.parent.name for path in gerar.CONTENT.glob("*/index.json"))
    tracks = list(dict.fromkeys(args.trilhas)) or (["javascript","go"] if args.integral else known)
    if invalid := set(tracks) - set(known):
        parser.error("Trilhas desconhecidas: " + ", ".join(sorted(invalid)))
    check = [key for key, _, _ in gerar.lessons(set(tracks)) if ("/integra-" in key) == args.integral]
    if not check or subprocess.call([sys.executable, gerar.__file__, "--check", *check]):
        parser.error("Confira os episódios pendentes antes de montar os livros.")
    manifest = json.loads(gerar.MANIFEST.read_text(encoding="utf8"))
    args.destino.mkdir(exist_ok=True, parents=True)
    for track in tracks:
        assemble(track, args.destino, manifest, args.integral)


if __name__ == "__main__":
    main()
