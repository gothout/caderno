O aninhamento permite escrever regras relacionadas lado a lado. O escopo permite delimitar uma região da árvore. Vale separar os dois conceitos ao depurar estilos.

```css
.artigo {
  line-height: 1.7;
  & > h2 { margin-block-start: 1.5em; }
  &.compacto { line-height: 1.4; }
  &:hover { background-color: var(--fundo, transparent); }
}
@scope (.artigo) to (.cartao) {
  a { text-decoration-thickness: 0.12em; }
}
```

## O papel do &

`&.compacto` exige que o mesmo elemento tenha as duas classes. Se colocar um espaço, `& .compacto` busca um descendente. Uma lista de seletores na regra externa pode aumentar a especificidade de todas as alternativas. Para bibliotecas fáceis de personalizar, experimente envolver a base em `:where()`.

## Onde parar

A raiz do escopo é o artigo. O limite exclui o cartão e sua subárvore da seleção. Propriedades herdadas ainda podem atravessar esse limite pelo valor de um ancestral. Dentro da regra, `:scope` representa a raiz. Verifique o suporte no conjunto de navegadores da aplicação.

## Atravessar uma fronteira explícita

Para estilizar uma peça exposta por um Web Component, use `cartao-livro::part(titulo)` se o componente publicou essa parte. No estilo interno, `:host` seleciona o próprio componente. `::slotted(p)` alcança parágrafos distribuídos diretamente para um slot. Mantenha uma regra básica fora de recursos novos para preservar a legibilidade.

Para consultar também, veja [Scoping](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Scoping) e [Shadow parts](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Shadow_parts).
