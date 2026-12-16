"""Recenseia páginas nos checkouts oficiais. Não altera textos ou traduções."""
from pathlib import Path
import argparse
import collections
import json
import re
import subprocess


def save(track, path, folders):
    commit = subprocess.check_output(["git", "-C", path, "rev-parse", "HEAD"], text=True).strip()
    seen = set()
    for label, urls in folders.items():
        for url in urls:
            if url in seen:
                raise ValueError(url)
            seen.add(url)
        print(label, len(urls))
    doc = dict(revision=commit, sections=folders)
    output = Path("content", track, "fontes.json")
    output.write_text(json.dumps(doc, ensure_ascii=False, indent=2) + "\n", encoding="utf8")


def javascript(repo):
    root = repo / "files/en-us/web/javascript"
    folders = {"JavaScript": [], "Guia de JavaScript": [], "Referência da linguagem": []}
    for file in sorted(root.rglob("index.md")):
        slug = re.search(r"^slug: (.+)$", file.read_text(), re.M)[1].strip()
        group = ("Guia de JavaScript" if "/Guide" in slug else
                 "Referência da linguagem" if "/Reference" in slug else "JavaScript")
        folders[group].append("https://developer.mozilla.org/en-US/docs/" + slug)
    # A ordem editorial do sumário também define a gravação contínua.
    path = "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide"
    contents = (root / "guide/index.md").read_text()
    links = re.findall(r"\(/en-US/docs/Web/JavaScript/Guide/([^#)]+)", contents)
    order = list(dict.fromkeys([path] + [path + "/" + slug for slug in links]))
    for url in folders["Guia de JavaScript"]:
        if url not in order:
            order.insert(order.index(url.rsplit("/", 1)[0]) + 1, url)
    assert set(order) == set(folders["Guia de JavaScript"])
    folders["Guia de JavaScript"] = order
    ref = "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference"
    # As páginas de entrada vêm antes dos itens que detalham.
    priority = [ref + suffix for suffix in ["", "/Global_Objects", "/Global_Objects/globalThis",
                "/Global_Objects/Infinity", "/Global_Objects/NaN", "/Global_Objects/undefined",
                "/Classes", "/Classes/constructor",
                "/Classes/extends", "/Classes/Public_class_fields", "/Classes/Private_elements",
                "/Classes/static", "/Classes/Static_initialization_blocks"]]
    folders["Referência da linguagem"].sort(key=lambda u: priority.index(u) if u in priority else len(priority))
    save("javascript", repo, folders)


def golang(repo):
    root = repo / "_content/doc"
    folders = collections.defaultdict(list)
    folders["Introdução e instalação"] = ["https://go.dev/doc/", "https://go.dev/doc/install",
                                         "https://go.dev/doc/manage-install", "https://go.dev/doc/install/source"]
    # Número de telas da edição web, que inclui as seções exclusivas do Playground.
    for name, count in [("welcome", 5), ("basics", 17), ("flowcontrol", 14), ("moretypes", 27),
                        ("methods", 26), ("generics", 3), ("concurrency", 11)]:
        for number in range(1, count + 1):
            folders["Tour de Go"].append(f"https://go.dev/tour/{name}/{number}")
    for subdir, group in [("tutorial", "Tutoriais"), ("database", "Bancos de dados"), ("modules", "Módulos")]:
        for file in sorted((root / subdir).iterdir()):
            if file.suffix not in [".md", ".html"]:
                continue
            if '"Redirect":' in file.read_text()[:300]:
                continue
            path = "" if file.stem == "index" else file.stem
            folders[group].append(f"https://go.dev/doc/{subdir}/{path}")
    for path in ["doc/code", "doc/effective_go", "doc/faq", "doc/editors", "doc/diagnostics",
                 "doc/gc-guide", "doc/security/fuzz/", "doc/build-cover", "doc/pgo",
                 "doc/jsonv2-migration", "doc/articles/wiki/", "doc/articles/race_detector",
                 "doc/comment", "doc/toolchain", "doc/gdb", "doc/go1compat", "doc/telemetry",
                 "doc/install/gccgo", "doc/cmd", "doc/contribute", "doc/devel/release", "doc/codewalk/functions",
                 "doc/codewalk/markov", "doc/codewalk/sharemem", "doc/articles/go_command", "doc/asm",
                 "ref/spec", "ref/mod", "ref/mem"]:
        folders["Outros guias e referências"].append("https://go.dev/" + path)
    for name in json.loads(Path("content/go/pacotes.json").read_text()):
        folders["Biblioteca padrão"].append("https://pkg.go.dev/" + name)
    save("go", repo, folders)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("mdn_content", type=Path)
    parser.add_argument("go_website", type=Path)
    args = parser.parse_args()
    javascript(args.mdn_content)
    golang(args.go_website)
