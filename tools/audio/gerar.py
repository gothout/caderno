#!/usr/bin/env python3
"""Crie um MP3 por aula. Consulte README.md para uso e requisitos."""

import argparse
import hashlib
import json
import multiprocessing
import os
import re
import subprocess
import sys
import tempfile
import time
import urllib.request
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

from narracao import pronunciation
from podcast import script
from edicao import volumes

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "public/audio"
CONTENT = ROOT / "content"
MANIFEST = OUT / "index.json"
REVISION = 4
RATE = 24000
GITHUB = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/"
NVIDIA = ("https://huggingface.co/nvidia/kokoro-82M-onnx-opt/resolve/"
          "4715915bc1a4af683ceb826a2d365d59ec666d13/")
MODEL = {"cpu": "kokoro-v1.0.onnx", "cuda": "kokoro-82m-v1.0.onnx"}
VOICES = "voices-v1.0.bin"
CHECKSUMS = {
    MODEL["cpu"]: "7d5df8ecf7d4b1878015a32686053fd0eebe2bc377234608764cc0ef3636a6c5",
    MODEL["cuda"]: "89abd5cc24130a0e3b9047a6c08ab4cde5bf5f83c92aacc02cffc0084fc3ebfa",
    VOICES: "bca610b8308e8d99f32e6fe4197e7ec01679264efed0cac9140fe9c29f1fbf7d",
}


def digest(data):
    return hashlib.sha256(data).hexdigest()


def model(folder, device):
    folder.mkdir(exist_ok=True, parents=True)
    for name in (MODEL[device], VOICES):
        path = folder / name
        checksum = CHECKSUMS[name]
        if not path.exists() or digest(path.read_bytes()) != checksum:
            print("Obtendo", name, flush=True)
            source = NVIDIA if name == MODEL["cuda"] else GITHUB
            with urllib.request.urlopen(source + name, timeout=120) as response:
                data = response.read()
            if digest(data) != checksum:
                raise RuntimeError("Download inválido. Confira a origem de " + name)
            path.write_bytes(data)
    return folder / MODEL[device]


def load_voice(path, device, name):
    global kokoro, espeak, speaker
    import onnxruntime as ort
    from kokoro_onnx import Kokoro
    from phonemizer.backend import EspeakBackend

    options = ort.SessionOptions()
    options.intra_op_num_threads = options.inter_op_num_threads = 1
    options.log_severity_level = 3
    ort.set_default_logger_severity(3)
    providers = ["CPUExecutionProvider"]
    if device == "cuda":
        ort.preload_dlls(directory="")
        providers.insert(0, ("CUDAExecutionProvider", {
            "gpu_mem_limit": 2 * 1024**3, "cudnn_conv_algo_search": "HEURISTIC",
        }))
    session = ort.InferenceSession(str(path), sess_options=options, providers=providers)
    if device == "cuda" and "CUDAExecutionProvider" not in session.get_providers():
        raise RuntimeError("CUDA indisponível. Consulte o README ou omita --cuda.")
    kokoro = Kokoro.from_session(session, str(path.parent / VOICES))
    speaker = kokoro.get_voice_style(name)
    espeak = EspeakBackend(language="pt-br", preserve_punctuation=True, with_stress=True)


def speak(segment):
    import numpy as np

    text, pause = segment
    phonemes = espeak.phonemize([text], strip=True)[0]
    speed = 0.94 if text.endswith("?") else 0.96 if pause >= 650 else 0.99
    samples, rate = kokoro.create(kokoro.tokenizer.known(phonemes), voice=speaker,
                                  speed=speed, is_phonemes=True,
                                  sentence_pause=.26, clause_pause=.11)
    if rate != RATE or not np.isfinite(samples).all() or np.max(np.abs(samples)) < 0.01:
        raise RuntimeError("Áudio inválido em " + text[:100])
    # Suavize só as pontas. Evite amplificar respirações e ruído de fundo.
    ramp = np.linspace(0, 1, min(round(rate * 0.004), len(samples) // 2))
    samples[:len(ramp)] *= ramp
    samples[-len(ramp):] *= ramp[::-1]
    result = np.clip(samples, -0.99, 0.99)
    return (result * 32767).astype("<i2").tobytes() + bytes(2 * int(pause / 1000 * RATE))


def prepare(key, meta, data):
    for segment in script(meta["title"], data.decode(), key, meta.get("question")):
        line, pause = segment[:2]
        line = pronunciation(line)
        if re.search(r"\w", line):
            yield line, pause


def encode(pool, key, meta, segments):
    from imageio_ffmpeg import get_ffmpeg_exe

    dest = OUT / f"{key}.mp3"
    dest.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=dest.parent) as folder:
        tmp = Path(folder) / "aula.mp3"
        cmd = [
            get_ffmpeg_exe(), "-loglevel", "error", "-f", "s16le", "-ar", str(RATE),
            "-ac", "1", "-i", "-",
            "-af", "volume=1.95,alimiter=limit=0.80:attack=4:release=55:level=false:latency=true",
            "-c:a", "libmp3lame", "-b:a", "32k",
            "-metadata", "title=" + meta["title"], "-metadata", "album=Caderno",
            "-metadata", "artist=Caderno • Kokoro " + meta["voice"], str(tmp),
        ]
        size = 0
        with subprocess.Popen(cmd, stdin=subprocess.PIPE) as ffmpeg:
            # A ordem de leitura se mantém mesmo com mais de um processo de voz.
            # Trabalhe em janelas para limitar a memória nos capítulos mais longos.
            for i in range(0, len(segments), 160):
                for raw in pool.map(speak, segments[i:i + 160]):
                    ffmpeg.stdin.write(raw)
                    size += len(raw)
        if ffmpeg.returncode or size <= RATE * 2 or tmp.stat().st_size < 1000:
            raise RuntimeError("Falha na codificação de " + key)
        meta.update(duration=round(size / (RATE * 2), 3), bytes=tmp.stat().st_size,
                    mp3sha256=digest(tmp.read_bytes()))
        tmp.replace(dest)


def lessons(filters):
    found = set()
    for index in sorted(CONTENT.glob("*/index.json")):
        track = index.parent.name
        if filters and not any(item.split("/")[0] == track for item in filters):
            continue
        for record in volumes(index):
            key = f"{track}/{record['slug']}"
            if not re.fullmatch(r"[\w-]+/[\w-]+", key):
                raise ValueError("Nome inválido " + key)
            matches = {key, track} & filters
            if filters and not matches:
                continue
            found.update(matches)
            data = (CONTENT / f"{key}.md").read_bytes()
            meta = dict(title=record["title"], sha256=digest(data), revision=REVISION)
            if "question" in record:
                meta["question"] = record["question"]
            yield key, data, meta
    if filters - found:
        raise ValueError("Não encontrado no índice " + ", ".join(sorted(filters - found)))


def current(key, metadata, previous, check):
    path = OUT / f"{key}.mp3"
    return (all(value == previous.get(k) for k, value in metadata.items())
            and path.is_file() and previous.get("duration", 0) > 0
            and path.stat().st_size == previous.get("bytes")
            and (not check or previous.get("mp3sha256") == digest(path.read_bytes())))


def queue_items(text):
    """Consuma só linhas completas. Cada linha identifica uma aula já revisada."""
    for line in text.splitlines(keepends=True):
        if not line.endswith("\n"):
            return
        key = line.strip()
        if key == "FIM":
            yield key
            return
        if key:
            if not re.fullmatch(r"[\w-]+/[\w-]+", key):
                raise ValueError(f"Linha inválida na fila: {key!r}")
            yield key


def follow(args):
    """Releia índices, perguntas e roteiros a cada lote, sem manifestos concorrentes."""
    command = [sys.executable, str(Path(__file__).resolve()), "--workers", str(args.workers),
               "--cache", str(args.cache), "--voice", args.voice]
    if args.cuda:
        command.append("--cuda")
    args.fila.touch(exist_ok=True)
    done = []
    print(f"Acompanhando {args.fila}. Acrescente FIM em uma linha para encerrar.", flush=True)
    while True:
        items = list(queue_items(args.fila.read_text(encoding="utf8")))
        if items[:len(done)] != done:
            raise ValueError("A fila mudou de ordem. Reinicie o comando para revisar a lista.")
        stop = items[-1:] == ["FIM"]
        if stop:
            items.pop()
        pending = items[len(done):]
        if pending:
            status = subprocess.run(command + ["--"] + pending).returncode
            if status:
                return status
            done = items
        if stop:
            return 0
        if not pending:
            time.sleep(2)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("aulas", nargs="*", help="Trilha ou trilha/slug. Sem filtro, gera todas.")
    parser.add_argument("--workers", type=int, help="Número de processos")
    parser.add_argument("--cuda", action="store_true", help="Usar uma GPU NVIDIA")
    parser.add_argument("--voice", choices=("pm_santa", "pf_dora", "pm_alex"), default="pm_santa")
    parser.add_argument("--cache", type=Path, default=Path.home() / ".cache/caderno/voz")
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--fila", type=Path, help="Acompanhar arquivo com uma aula por linha")
    mode.add_argument("--check", action="store_true", help="Verificar hashes e durações")
    mode.add_argument("--script", action="store_true", help="Exibir o roteiro sem gerar áudio")
    mode.add_argument("--force", action="store_true", help="Refazer mesmo sem alterações")
    args = parser.parse_args()
    if args.workers is None:
        args.workers = 2 if args.cuda else min(4, os.cpu_count() or 1)
    if args.workers < 1:
        parser.error("Informe ao menos um processo de voz")
    if args.fila:
        if args.aulas:
            parser.error("Informe as aulas dentro do arquivo de fila")
        return follow(args)
    index = json.loads(MANIFEST.read_text(encoding="utf8")) if MANIFEST.exists() else {}
    todo = []
    count = 0
    for key, data, meta in lessons(set(args.aulas)):
        count += 1
        meta["voice"] = args.voice
        segments = list(prepare(key, meta, data))
        meta["scriptsha256"] = digest(json.dumps(segments, ensure_ascii=False).encode())
        if args.script:
            print(key)
            for line, _ in segments:
                print(line)
        elif (not args.force and not args.check and key in index
              and index[key].get("sha256") != meta["sha256"]
              and current(key, {**meta, "sha256": index[key].get("sha256")}, index[key], True)):
            # Mudança em código ou links que manteve o roteiro e as pausas idênticos.
            # Confira o hash dos bytes do MP3 antes de aproveitar a gravação.
            index[key].update(sha256=meta["sha256"])
            temporary = MANIFEST.with_suffix(".tmp")
            temporary.write_text(json.dumps(index, ensure_ascii=False, indent=2, sort_keys=True)
                                 + "\n", encoding="utf8")
            temporary.replace(MANIFEST)
        elif args.force or not current(key, meta, index.get(key, {}), args.check):
            todo.append((key, segments, meta))
    if not count:
        parser.error("Nenhuma aula encontrada")
    if args.script:
        return 0
    print(f"{len(todo)} de {count} aula(s) pendente(s).", flush=True)
    if args.check:
        for key, _, _ in todo:
            print(key)
        return int(bool(todo))
    if not todo:
        return 0

    positions = {item: i for i, item in enumerate(args.aulas)}
    todo.sort(key=lambda job: positions.get(job[0], positions.get(job[0].split("/")[0], 0)))
    context = multiprocessing.get_context("spawn")
    device = "cuda" if args.cuda else "cpu"
    start = time.monotonic()
    total = 0
    with ProcessPoolExecutor(max_workers=args.workers, mp_context=context,
                             initializer=load_voice,
                             initargs=(model(args.cache, device), device, args.voice)) as pool:
        for n, (key, segments, meta) in enumerate(todo, 1):
            encode(pool, key, meta, segments)
            index[key] = meta
            temporary = MANIFEST.with_suffix(".tmp")
            temporary.write_text(json.dumps(index, ensure_ascii=False, indent=2, sort_keys=True)
                                 + "\n", encoding="utf8")
            temporary.replace(MANIFEST)
            total += meta["duration"]
            speed = total / (time.monotonic() - start)
            print(f"[{n}/{len(todo)}] {key} • {meta['duration']:.0f}s • {speed:.1f}×", flush=True)
    return 0


if __name__ == "__main__":
    sys.exit(main())
