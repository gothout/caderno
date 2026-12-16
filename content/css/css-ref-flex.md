O crescimento divide o espaço que sobrou. Se os itens começaram com larguras diferentes, adicionar a mesma quantidade aos dois preserva a diferença.

```css
.busca {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: .75rem 1rem;
}
.busca input { flex: 1 1 16rem; min-inline-size: 0; }
.busca button { flex: 0 0 auto; }
```

## Desmonte o atalho

Em `flex: 1 1 16rem`, o primeiro valor permite crescer. O segundo permite encolher. O terceiro é a base do cálculo. Se dois itens começam com 120 e 200 pixels e sobram 80, o mesmo fator de crescimento distribui 40 para cada um, respeitando os limites. Ao encolher, a base também entra na proporção.

Para colunas que devem partir do mesmo ponto, experimente `flex: 1 1 0` e examine os mínimos de conteúdo. Para manter uma ação na extremidade da linha, teste `margin-inline-start: auto` nela.

## Identifique os eixos

`flex-direction` determina o eixo principal. `justify-content` distribui o espaço livre nesse eixo. `align-items` controla o alinhamento transversal. `align-self` permite uma exceção. Quando há várias linhas, `align-content` distribui essas linhas se o contêiner tiver espaço transversal disponível.

`gap` cria vãos entre itens. A versão com dois valores define primeiro os vãos de linha e depois os de coluna. Teste textos longos, botões quebrando e zoom. Mudar `order` ou usar uma direção invertida muda a apresentação, mas pode deixar o foco do teclado seguindo outra sequência.

Para consultar também, veja [Box alignment](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Box_alignment) e [Gaps](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Gaps).
