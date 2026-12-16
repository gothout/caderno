Uma transformação altera o desenho da caixa e pode mudar a referência de descendentes posicionados. O espaço ocupado no fluxo continua sendo o da posição original.

```css
.cartao { border: 1px solid transparent; }
.cartao:focus-within { border-color: currentColor; }
@media (prefers-reduced-motion: no-preference) {
  .cartao { transition: transform 180ms ease-out; }
  .cartao:focus-within { transform: translateY(-3px); }
}
```

## Transforme na ordem certa

`translate` desloca, `scale` redimensiona e `rotate` gira. Em uma lista de `transform`, mudar a ordem das funções pode mudar o resultado. Experimente alternar `rotate(20deg) translateX(50px)` e `translateX(50px) rotate(20deg)`. Ajuste o ponto de referência com `transform-origin`. Em cenas tridimensionais, `perspective` altera a projeção e `backface-visibility` decide se o verso continua visível.

## Controle a passagem de um estado ao outro

Uma transição precisa de um valor inicial e outro final compatíveis. Declare a propriedade que realmente muda. Evite `transition: all` quando uma mudança de tamanho ou de cor deve ser imediata. Na forma abreviada, o primeiro tempo indica duração e o segundo, atraso.

`linear` mantém o ritmo. `ease-out` desacelera. `cubic-bezier()` permite desenhar a curva e `steps()` avança por saltos. Use a ferramenta de animações do navegador para observar a mudança em câmera lenta.

`will-change` dá uma pista antecipada sobre uma alteração provável. Reservar recursos para centenas de cartões pode piorar o consumo de memória. Meça o problema antes, aplique só durante a necessidade e retire a indicação depois.

Para consultar também, veja [Transitions](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Transitions) e [Easing functions](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Easing_functions) e [Will change](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Will_change).
