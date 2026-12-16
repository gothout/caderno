Uma cor funciona em relação ao fundo e ao contexto. No lugar de espalhar tons pela folha de estilo, dê nome a cada função, como fundo, texto e destaque.

```css
:root {
  color-scheme: light dark;
  --papel: #fff;
  --tinta: #182039;
}
@media (prefers-color-scheme: dark) {
  :root { --papel: #111827; --tinta: #f4f6ff; }
}
body { background-color: var(--papel); color: var(--tinta); }
a { color: inherit; text-decoration: underline; }
@media (forced-colors: active) {
  button { border: 1px solid ButtonText; }
}
```

## Defina e misture

Hexadecimal é útil para cores fixas. Em `rgb(30 90 180 / 50%)`, o último valor controla a transparência. Em `hsl()`, os canais representam matiz, saturação e luminosidade. `oklch()` permite ajustar luminosidade perceptual, intensidade da cor e matiz. Duas cores com a mesma luminosidade declarada ainda precisam ser medidas no fundo real.

Use `currentColor` em ícones e bordas que devem acompanhar a cor do texto. Para suavizar um destaque, experimente `color-mix(in oklab, currentColor 15%, transparent)` sobre o fundo e confira o resultado.

## Respeite os ajustes do aparelho

O esquema de cores orienta controles nativos. No modo de cores forçadas, o navegador pode trocar fundos e remover sombras. Preserve contornos visíveis. Evite anular essa preferência com `forced-color-adjust: none` sem necessidade. Indique erros também com mensagens, ícones ou texto. Na impressão, `print-color-adjust: exact` é uma preferência que o usuário pode substituir.

Para consultar também, veja [Color adjustment](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Color_adjustment).
