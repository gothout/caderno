Pintar uma figura e calcular o espaço disponível para as linhas são operações diferentes. Para texto que envolve uma foto de perfil, use uma forma no cálculo do fluxo.

```css
.retrato {
  float: inline-start;
  width: 8rem;
  aspect-ratio: 1;
  object-fit: cover;
  shape-outside: circle(48%);
  shape-margin: .75rem;
  clip-path: circle(48%);
}
```

`shape-outside` altera o contorno que as linhas evitam ao passar ao lado do float. `clip-path` altera a área visível e a região que pode receber eventos de ponteiro. Os dois círculos coincidem porque você escolheu os mesmos valores.

## Transparência gradual

```css
.vinheta { mask-image: linear-gradient(black 70%, transparent); }
.foto { filter: grayscale(1) contrast(1.1); }
.painel { background: rgb(20 28 44 / 85%); backdrop-filter: blur(8px); }
```

Uma máscara pode usar o canal alfa para esconder partes aos poucos. Em máscaras de luminância, os valores claros e escuros também importam. `filter` altera o próprio conteúdo e `backdrop-filter` trabalha sobre o que aparece atrás. Uma superfície inteiramente opaca esconde o efeito de fundo.

## Misture com cuidado

`background-blend-mode` combina camadas de fundo. `mix-blend-mode` mistura a caixa com a composição de trás. `isolation: isolate` restringe a mistura a um grupo. Teste contraste em várias fotos e meça o custo de filtros grandes ao rolar em um telefone.

Para consultar também, veja [Filter effects](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Filter_effects) e [Shapes](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Shapes) e [Compositing and blending](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Compositing_and_blending).
