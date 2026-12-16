Na lista de aulas, “JS.1” é um título literal. Em uma expressão regular, o ponto também pode significar um caractere qualquer. Uma busca que esqueça essa diferença pode devolver “JSX1” como resultado.

## Criar o padrão

Um literal como `/JS\.1/i` é conveniente para um padrão fixo. A barra invertida transforma o ponto em um ponto literal. Use `new RegExp(padrao, flags)` quando alguma parte só for conhecida durante a execução. Uma string comum passa pela interpretação do JavaScript antes de chegar ao construtor. Para representar `\d` dentro dela, escreva `"\\d"`.

```js
const termo = "JS.1";
const aulas = ["JS.1", "JSX1", "Introdução a js.1"];
const busca = typeof RegExp.escape === "function"
  ? new RegExp(RegExp.escape(termo), "i")
  : null;

const resultado = aulas.filter(titulo => busca
  ? busca.test(titulo)
  : titulo.toLowerCase().includes(termo.toLowerCase())
);
console.log(resultado);
```

`RegExp.escape` prepara o texto para ser incorporado como parte literal do padrão. Em ambientes sem esse método, o exemplo faz uma busca textual simples. Só o primeiro e o último título passam.

## Interpretar as flags

| Flag | Efeito |
| --- | --- |
| `i` | Ignora diferenças de caixa na comparação. |
| `g` | Procura várias ocorrências. Pode atualizar `lastIndex` em chamadas sucessivas. |
| `y` | Exige que a próxima ocorrência comece exatamente em `lastIndex`. |
| `m` | Permite que início e fim do padrão se refiram a linhas individuais. |
| `s` | Faz o ponto corresponder também a quebras de linha. |
| `u`, `v` | Ativam modos Unicode. `v` amplia os conjuntos de caracteres e não pode ser combinado com `u`. |
| `d` | Inclui índices de início e fim no resultado de uma captura. |

Use `test` para uma pergunta de sim ou não, `exec` para examinar uma ocorrência e `matchAll` com `g` para percorrer todas as capturas. Ao testar títulos independentes, evite compartilhar uma expressão com `g` ou `y` sem ajustar `lastIndex`.
