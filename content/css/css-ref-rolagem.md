Ao abrir um fragmento da URL, o navegador pode encostar o destino no alto da janela. Um cabeçalho fixo cobre as primeiras linhas. Indique a distância desejada na região que rola ou no próprio destino.

```css
html { scroll-padding-block-start: 5rem; }
.capitulo { scroll-margin-block-start: .5rem; }
.prateleira {
  display: flex;
  overflow-x: auto;
  scroll-snap-type: x proximity;
}
.prateleira > article { flex: 0 0 80%; scroll-snap-align: start; }
```

## Três decisões de rolagem

`scroll-padding` ajusta a área útil do contêiner. `scroll-margin` dá espaço ao destino. `scroll-snap-type` orienta o encaixe quando o gesto termina. `proximity` permite parar entre cartões. Use `mandatory` com cuidado em conteúdo maior que a área visível.

O navegador tenta manter a posição quando uma imagem anterior termina de carregar. Reserve as dimensões da imagem primeiro. Se um componente já controla a posição por código, avalie `overflow-anchor: none` na região específica para não disputar o controle.

## Meça no sistema certo

```js
const titulo = document.querySelector('h2')
if (titulo) {
  const caixa = titulo.getBoundingClientRect()
  console.log(caixa.top, caixa.top + window.scrollY)
  titulo.scrollIntoView({ block: 'nearest' })
}
```

A primeira coordenada é relativa ao viewport. A soma dá uma posição do documento no caso simples de rolagem da janela. Para uma lista interna, verifique também `scrollTop`, `clientHeight` e `scrollHeight` da própria lista. Em dispositivos com zoom ou teclado virtual, `visualViewport` pode informar a área que permanece visível.

Para consultar também, veja [Scroll anchoring](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Scroll_anchoring) e [CSSOM view](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/CSSOM_view).
