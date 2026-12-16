Um elemento pode ter largura de cinquenta por cento só para o conteúdo. Quando você adiciona padding e borda, a caixa fica maior. Em uma linha com dois itens, isso pode consumir todo o espaço.

```css
*, *::before, *::after { box-sizing: border-box; }
.coluna { width: 50%; padding: 1rem; border: 1px solid; }
.capa { inline-size: 100%; aspect-ratio: 3 / 2; object-fit: cover; }
```

## De dentro para fora

Conteúdo, padding, borda e margem têm papéis diferentes. Com `content-box`, a largura declarada costuma valer para o conteúdo. Com `border-box`, inclui padding e borda. A margem fica de fora nos dois casos. Um `gap` entre colunas também ocupa espaço. Para duas colunas com vão, prefira Grid.

Margens verticais de blocos no fluxo normal podem colapsar. Um contêiner com `display: flow-root` estabelece um novo contexto de formatação de bloco, contém floats internos e evita certos colapsos de margem com os filhos.

## Comportamento externo e interno

`inline-flex` participa da linha por fora e organiza os filhos com Flexbox por dentro. `display: none` remove a caixa e seu conteúdo da apresentação. `visibility: hidden` preserva o espaço. `display: contents` retira a caixa principal, afetando o que pode receber fundo ou borda. Confira também a árvore de acessibilidade.

`min-content` considera as oportunidades de quebra. `max-content` tenta manter o conteúdo sem quebras opcionais. `fit-content` leva o espaço disponível em conta entre esses limites. Um nome de arquivo longo pode exigir `overflow-wrap: anywhere` e `min-inline-size: 0` no item.

Para consultar também, veja [Box model](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Box_model) e [Box sizing](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Box_sizing).
