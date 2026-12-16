"""Testes locais sem sintetizar voz nem baixar os pesos."""

import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import gerar
from narracao import pronunciation
from podcast import script


class Roteiro(unittest.TestCase):
    def test_conceitos_e_pausas(self):
        text = (
            "## Instalação\n\n"
            "Use [a referência](https://example.org/fonte).\n\n"
            "```shell\ngo run .\n```\n"
        )
        parts = list(script("Introdução", text, "laravel/arquitetura"))
        self.assertTrue(parts[0][0].endswith("?"))
        self.assertGreaterEqual(parts[0][1], 900)
        self.assertEqual(parts[-1][0], parts[0][0])
        all_text = " ".join(s for s, _ in parts)
        self.assertIn("a referência", all_text)
        self.assertNotIn("example.org", all_text)
        self.assertIn("terminal", all_text)
        self.assertNotIn("```", all_text)

    def test_texto_integral_preserva_lista_e_fala_dos_exemplos(self):
        key = "go/integra-exemplo"
        note = "<!-- fala: A função imprime a soma dos dois valores. -->"
        md = ("<a name=\"step\"></a>\n## Pratique\n\n1. Crie o arquivo.\n\n"
              "   ```go\n   fmt.Println(1+2)\n   ```\n\n" + note +
              "\n\n   Compare com a previsão.\n\n2. Execute o teste.")
        spoken = " ".join(s for s, _ in script("Teste", md, key, "O que vai aparecer?"))
        self.assertNotIn("fmt", spoken)
        self.assertNotIn("fala:", spoken)
        self.assertIn("Pratique. Crie o arquivo. A função imprime a soma dos dois valores. "
                      "Compare com a previsão. Execute o teste.", spoken)
        with self.assertRaisesRegex(ValueError, "Exemplo sem narração"):
            list(script("Teste", md.replace(note, ""), key))
        with self.assertRaisesRegex(ValueError, "Fala extra"):
            list(script("Teste", md + "\n" + note, key))

    def test_pronuncia_preserva_significado(self):
        line = pronunciation("Go 1.27, Vue e HTML")
        self.assertEqual(line, "gôu 1 ponto 27, víu e HTML")
        long_id = pronunciation("ID 1630542a-246b-4b66-afa1-dd72a4c43515")
        self.assertIn("identificador do exemplo", long_id)
        self.assertNotIn("1630542a", long_id)

    def test_texto_longo(self):
        paragraph = "O capítulo acompanha cada etapa da execução. " * 50
        parts = list(gerar.prepare("go/teste", {"title": "Aula"}, paragraph.encode()))
        self.assertTrue(all(len(line) <= 235 for line, _ in parts))
        self.assertEqual(sum(line.count("execução") for line, _ in parts), 50)


class Geracao(unittest.TestCase):
    def test_reutilizacao(self):
        with tempfile.TemporaryDirectory() as directory, patch.object(gerar, "OUT", Path(directory)):
            audio = gerar.OUT / "trilha/aula.mp3"
            audio.parent.mkdir()
            audio.write_bytes(b"audio")
            meta = {"sha256": "hash", "voice": "pm_santa", "scriptsha256": "roteiro"}
            old = dict(meta, bytes=5, duration=1, mp3sha256=gerar.digest(audio.read_bytes()))
            self.assertTrue(gerar.current("trilha/aula", meta, old, True))
            for field in meta:
                altered = {**meta, field: "outro"}
                self.assertFalse(gerar.current("trilha/aula", altered, old, True))
            audio.write_bytes(b"outro")
            self.assertFalse(gerar.current("trilha/aula", meta, old, True))

    def test_arquivo_pendente_fora_da_selecao(self):
        with tempfile.TemporaryDirectory() as directory, patch.object(gerar, "CONTENT", Path(directory)):
            track = gerar.CONTENT / "go"
            track.mkdir()
            index = [{"slug": "primeiro", "title": "Primeiro"},
                     {"slug": "outro", "title": "Outro"}]
            (track / "index.json").write_text(json.dumps(index), encoding="utf8")
            (track / "primeiro.md").write_text("Conteúdo", encoding="utf8")
            records = list(gerar.lessons({"go/primeiro"}))
            self.assertEqual(records[0][0], "go/primeiro")
            with self.assertRaises(ValueError):
                list(gerar.lessons({"go/desconhecido"}))

    def test_fila(self):
        self.assertEqual(list(gerar.queue_items("go/um\ngo/doi")), ["go/um"])
        self.assertEqual(list(gerar.queue_items("go/um\nFIM\ngo/dois\n")), ["go/um", "FIM"])
        with self.assertRaises(ValueError):
            list(gerar.queue_items("go/../outro\n"))


if __name__ == "__main__":
    unittest.main()
