Na impressão, uma caixa pode se dividir em vários fragmentos. Em um artigo com colunas, o navegador enfrenta o mesmo problema ao passar da coluna esquerda para a direita.

```css
.resumo { columns: 18rem 2; column-gap: 2rem; }
.resumo h2 { column-span: all; }
@page { size: A4; margin: 18mm; }
@media print {
  nav, .player { display: none; }
  h2, h3 { break-after: avoid; }
  figure, tr { break-inside: avoid; }
  p { orphans: 3; widows: 3; }
  .capitulo + .capitulo { break-before: page; }
}
```

## Escolha o tipo de distribuição

Em múltiplas colunas, o texto continua no topo da próxima coluna. `column-width` sugere uma largura e `column-count` limita a quantidade. Use Grid quando o conteúdo precisar manter relações entre linhas e colunas.

`break-inside: avoid` é um pedido. Uma figura maior que a própria página precisa ser reduzida ou dividida. `orphans` limita a quantidade mínima de linhas que ficam no início do parágrafo no fragmento atual. `widows` limita as que seguem no próximo.

## Tabelas longas

```css
table { border-collapse: collapse; inline-size: 100%; }
th, td { padding: .5rem; overflow-wrap: anywhere; }
caption { caption-side: top; }
```

Com `table-layout: auto`, o conteúdo participa do cálculo das larguras. `fixed` com largura definida usa as colunas e a primeira linha para um cálculo previsível. Confira cabeçalhos repetidos na prévia de impressão. Uma tabela larga pode exigir uma região de rolagem horizontal na página e uma folha em paisagem no PDF.

Para consultar também, veja [Fragmentation](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Fragmentation) e [Paged media](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Paged_media) e [Table](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Table).
