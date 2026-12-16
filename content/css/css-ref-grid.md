Defina o menor cartão aceitável e peça ao Grid que repita a coluna enquanto houver espaço. O resultado se adapta até quando a lista é colocada numa barra lateral.

```css
.estante {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
  gap: 1rem;
}
.livro {
  display: grid;
  grid-row: span 3;
  grid-template-rows: subgrid;
}
```

## Calcule as faixas

`minmax` estabelece os extremos de cada faixa. O mínimo interno permite que um cartão caiba quando a largura disponível é menor que dezesseis rem. A unidade `fr` distribui o espaço restante depois dos tamanhos fixos e vãos. Para permitir que duas colunas encolham além do mínimo automático, use `repeat(2, minmax(0, 1fr))`.

`auto-fill` preserva as faixas vazias. `auto-fit` recolhe as vazias e com isso as ocupadas podem crescer. O cartão do exemplo ocupa três linhas e `subgrid` compartilha as faixas de linha do pai. Coloque título, descrição e ação como filhos diretos e compare cartões com textos diferentes.

## Áreas nomeadas

```css
.pagina {
  display: grid;
  grid-template-areas: "menu texto" "menu fontes";
  grid-template-columns: 14rem minmax(0, 1fr);
}
nav { grid-area: menu; }
main { grid-area: texto; }
footer { grid-area: fontes; }
```

Cada área nomeada deve formar um retângulo. Use um ponto para uma posição vazia. Itens sem posição explícita entram pelo algoritmo de auto-placement. `grid-auto-rows` controla as linhas geradas. O modo `dense` pode preencher buracos anteriores com itens posteriores. Confira se a ordem de leitura continua compreensível.
