Ao desenhar para a menor largura primeiro, você decide qual conteúdo deve aparecer antes dos detalhes laterais. Em telas maiores, a mesma estrutura pode apresentar uma coluna de apoio.

## Escolha a mudança pelo conteúdo

Imagine um `main` com a classe `leitor`, um artigo e um sumário como filhos diretos. Comece com uma coluna e acrescente a segunda quando os dois couberem.

```css
.leitor {
  display: grid;
  width: min(100% - 2rem, 74rem);
  margin-inline: auto;
  gap: 2rem;
}
.leitor article {
  min-width: 0;
  overflow-wrap: anywhere;
}
@media (min-width: 58rem) {
  .leitor {
    grid-template-columns: minmax(0, 1fr) 16rem;
    align-items: start;
  }
}
```

O intervalo reserva duas unidades. A coluna auxiliar pede dezesseis. Na largura de transição, descontando também as margens, sobram cerca de 38 para a leitura. O mínimo zero evita que uma sequência longa aumente a primeira coluna à força.

## Teste entre as larguras conhecidas

Arraste devagar a borda da janela. Observe o ponto em que os títulos quebram ou os controles se apertam. Teste zoom ampliado, orientação paisagem e nomes longos. Preserve no HTML a ordem em que o leitor deve percorrer o conteúdo.

### Experimente e confira

Aumente a coluna auxiliar para 20 unidades sem reduzir o espaço mínimo anterior do artigo. Acrescente quatro à largura de transição e use `@media (min-width: 62rem)`. Teste logo abaixo e logo acima desse limite.
