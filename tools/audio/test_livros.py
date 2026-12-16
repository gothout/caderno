"""Monte um livro de teste sem usar o modelo de voz."""

import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import gerar
import livros


class Livros(unittest.TestCase):
    def test_ordem_e_capitulos(self):
        with tempfile.TemporaryDirectory(prefix="livro d'áudio ") as tmp:
            folder = Path(tmp)
            (folder / "html").mkdir()
            index = [{"slug": "z", "title": "Significado de #"},
                     {"slug": "a", "title": "Onde entram = e ;?"}]
            (folder / "html/index.json").write_text(json.dumps(index))
            manifest = {}
            for i, item in enumerate(index):
                key = "html/" + item["slug"]
                (folder / (key + ".md")).write_text("Aula")
                livros.ffmpeg("-f", "lavfi", "-i", f"sine=f={500+i*100}:d=1:r=24000",
                              "-c:a", "libmp3lame", "-b:a", "32k", folder / (key + ".mp3"))
                manifest[key] = {"duration": 1}
            with patch.object(gerar, "OUT", folder), patch.object(gerar, "CONTENT", folder):
                livros.assemble("html", folder, manifest)
                path = folder / "caderno-html.mp3"
                tags = livros.ffmpeg("-copyts", "-i", path, "-f", "ffmetadata", "-").decode()
                self.assertEqual(tags.count("[CHAPTER]"), 2)
                self.assertLess(tags.index("Significado"), tags.index("Onde entram"))
                self.assertIn("CTOC", path.read_bytes().decode("latin1"))
                before = path.read_bytes()
                manifest["html/a"]["duration"] = 2
                with self.assertRaises(ValueError):
                    livros.assemble("html", folder, manifest)
                self.assertEqual(path.read_bytes(), before)


if __name__ == "__main__":
    unittest.main()
