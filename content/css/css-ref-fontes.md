O primeiro texto pode ser desenhado com uma fonte que já existe no aparelho. Se o arquivo baixado tiver métricas muito diferentes, o texto muda de tamanho e empurra o resto da página.

```css
@font-face {
  font-family: "Caderno Texto";
  src: url("./texto.woff2") format("woff2");
  font-style: normal;
  font-weight: 300 800;
  font-display: swap;
}
body { font: 400 1.125rem/1.65 "Caderno Texto", system-ui, sans-serif; }
.minutos { font-variant-numeric: tabular-nums; }
```

## Escolha uma alternativa

`font-family` é uma fila de opções. O navegador pode recorrer a outra fonte para desenhar apenas um caractere ausente. Teste acentos, cedilha, símbolos matemáticos e código. Declare um intervalo de peso só se o arquivo variável realmente cobrir os valores. Cadastre itálicos em uma face apropriada.

`swap` prioriza mostrar o texto enquanto o arquivo chega. `optional` pode manter a alternativa em conexões lentas. Quando tiver métricas confiáveis, ajuste `size-adjust`, `ascent-override` e `descent-override` para aproximar as duas apresentações.

## Meça depois de carregar

```js
async function medir() {
  await document.fonts.ready
  console.log(document.querySelector('h1')?.getBoundingClientRect().height)
}
medir()
```

Em uma aplicação que desenha texto em canvas, use `document.fonts.load` para pedir a face necessária e só depois medir as palavras. No painel de rede, simule uma conexão lenta e confira se a pessoa consegue começar a ler antes do download.

Para consultar também, veja [Font loading](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Font_loading).
