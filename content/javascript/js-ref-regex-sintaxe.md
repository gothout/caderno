Um padrão se torna legível quando você separa o que consome caracteres do que só impõe condições. A expressão a seguir reconhece códigos de duas trilhas e rejeita letras ou dígitos extras.

```js
const regra = /^(?<area>JS|GO)-(?<numero>[0-9]{2})(?:-REV)?$/u;
const testes = ["JS-02", "GO-12-REV", "GO-123", "CSS-01"];
for (const codigo of testes) {
  const resultado = regra.exec(codigo);
  console.log(codigo, resultado?.groups ?? "inválido");
}
```

As duas primeiras entradas são aceitas. A terceira tem um dígito a mais. A quarta usa uma alternativa ausente. Os marcadores de início e fim garantem a validação do código todo.

## Consultar por função

| Recurso | Como reconhecer |
| --- | --- |
| Literal e escape | `A` corresponde à letra. `\.` procura o ponto literal e `\n` procura uma quebra de linha. |
| Curinga | O ponto corresponde a um caractere. A flag `s` inclui terminadores de linha. |
| Alternativas | O traço vertical separa escolhas. Use um grupo para limitar a parte à qual elas se aplicam. |
| [Classes de caracteres](js-ref-regex-classes.md) | `[0-9]`, `[^0-9]`, `\s`, `\w`, `\d` e `\p{Letter}` descrevem conjuntos ou propriedades. |
| [Quantificadores](js-ref-regex-quantidade.md) | `?`, `*`, `+`, `{2}`, `{2,}`, `{2,4}` definem os limites de repetição. |
| [Grupos](js-ref-regex-grupos.md) | `(a)` captura. `(?<nome>a)` atribui um nome. `(?:a)` só agrupa. |
| Referências | `\1` ou `\k<nome>` exigem a repetição do texto capturado. |
| [Assertions](js-ref-regex-posicao.md) | `^`, `$`, `\b`, `\B`, `(?=...)`, `(?!...)`, `(?<=...)`, `(?<!...)` verificam limites ou contexto. |
| Modificadores locais | `(?i:go)` ignora diferenças de caixa só dentro do grupo em motores compatíveis. |

Os modos Unicode `u` e `v` são mutuamente exclusivos. A flag `d` inclui índices. As flags `g` e `y` controlam o avanço da busca. Para inspecionar uma expressão em execução, consulte a [referência de RegExp](js-ref-regexp.md).
