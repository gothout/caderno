Leia um seletor começando pelo elemento que quer alterar. Depois acrescente as relações que ele precisa ter com os outros.

```css
form input:invalid + button { outline: 2px solid currentColor; }
nav > a[aria-current="page"] { font-weight: bold; }
li:has(> input:checked) .nome { text-decoration: line-through; }
article > p:first-of-type::first-letter { font-size: 1.5em; }
```

## As quatro relações mais comuns

Um espaço aceita descendentes em qualquer profundidade. O sinal `>` exige um filho direto. O `+` exige que o segundo elemento seja o próximo irmão. O `~` permite outros irmãos no meio. Alterar a ordem visual com CSS não muda essas relações na árvore.

`:has()` testa uma relação a partir do elemento atual. `:not()` exclui correspondências. `:is()` reúne alternativas. `:where()` faz uma seleção semelhante com especificidade zero. Em `:nth-child(2n of .visivel)`, a contagem considera só irmãos com aquela classe.

## Pseudo-classes e pseudo-elementos

`:focus-visible` representa um estado de foco em que é útil exibir a indicação. `::before` e `::after` criam caixas associadas ao elemento quando há conteúdo definido. Deixe textos essenciais no HTML. Para marcadores de listas, use `::marker`. Para o trecho selecionado, `::selection`.

Em documentos que misturam linguagens, `@namespace svg url(http://www.w3.org/2000/svg);` permite escrever `svg|a` para selecionar links SVG. Coloque a declaração antes das regras de estilo e depois de eventuais imports.

Para consultar também, veja [Namespaces](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Namespaces) e [Pseudo-elements](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Pseudo-elements).
