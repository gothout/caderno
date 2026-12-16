O filtro precisa lidar com acentos, letras maiúsculas, listas vazias e consultas sem resultado. Você pode registrar essas expectativas em testes executáveis para conferir a regra sempre que a modificar.

## Escreva exemplos verificáveis

Use o arquivo `busca.mjs` da aula de módulos. Crie `busca.test.mjs` na mesma pasta. Com uma versão recente do Node.js, você pode usar o executor de testes integrado.

```js
import test from "node:test";
import assert from "node:assert/strict";
import { filtrar } from "./busca.mjs";

const aulas = [
  { titulo: "Funções" },
  { titulo: "Eventos" }
];

test("ignora acentos, caixa e espaços nas extremidades", () => {
  assert.deepEqual(filtrar(aulas, " FUNCOES "), [aulas[0]]);
});

test("termo vazio preserva os resultados", () => {
  assert.deepEqual(filtrar(aulas, ""), aulas);
});

test("assunto ausente devolve uma lista vazia", () => {
  assert.deepEqual(filtrar(aulas, "CSS"), []);
});
```

No terminal, dentro da pasta do projeto, execute o teste.

```shell
node --test busca.test.mjs
```

A comparação profunda avalia o conteúdo dos arrays e dos objetos. Comparar a identidade de dois arrays separados com igualdade estrita falharia mesmo que tivessem os mesmos itens.

## Prove que o teste detecta uma falha

Remova temporariamente a normalização dos acentos na função de busca. Execute os testes e observe qual caso falhou. Restaure o código e confira se os três casos passam novamente.

### Experimente e confira

Adicione uma verificação com catálogo vazio. A solução pode ser `test("catálogo vazio", () => assert.deepEqual(filtrar([], "go"), []))`. Execute outra vez. Agora devem passar quatro testes.
