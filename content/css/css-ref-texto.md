Em um leitor, uma palavra grande não pode empurrar a página para o lado. Ao mesmo tempo, um trecho de código pode precisar manter espaços. Use regras diferentes para cada material.

```css
article { overflow-wrap: anywhere; hyphens: auto; }
article h2 { text-wrap: balance; }
pre { white-space: pre; overflow-x: auto; tab-size: 4; }
a { text-underline-offset: .2em; text-decoration-thickness: .09em; }
::highlight(busca) { background-color: #ffe78f; color: #292212; }
```

## Aproveite o idioma

A hifenização automática depende do dicionário e do idioma marcado no HTML. `white-space: pre-wrap` mantém espaços e permite quebras. `word-break: break-all` pode partir uma palavra no meio sem necessidade. Prefira começar com `overflow-wrap` e teste endereços longos.

Para alinhar o texto, `text-align: start` respeita a direção. `letter-spacing` muda o espaço entre caracteres e `word-spacing` muda o espaço entre palavras. Confira acentos e ascendentes ao reduzir a altura de linha.

## Destaque um intervalo

```js
const texto = document.querySelector('article p')?.firstChild
if (texto?.nodeType === Node.TEXT_NODE && globalThis.CSS?.highlights) {
  const i = texto.data.indexOf('Go')
  if (i >= 0) {
    const trecho = new Range()
    trecho.setStart(texto, i)
    trecho.setEnd(texto, i + 2)
    CSS.highlights.set('busca', new Highlight(trecho))
  }
}
```

O exemplo examina só o primeiro nó de texto. Para marcar várias ocorrências, reúna os intervalos num único `Highlight`. Ao limpar a busca, use `CSS.highlights.delete('busca')`. Informe também a quantidade de resultados no HTML. A cor sozinha não comunica quantas ocorrências existem.

Para consultar também, veja [Text decoration](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Text_decoration) e [Custom highlight API](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Custom_highlight_API).
