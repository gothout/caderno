Primeiro faça a troca de conteúdo funcionar sozinha. O navegador pode capturar a apresentação antiga, executar a atualização do DOM e animar a passagem para a nova visualização.

```js
function mostrarLivro(livro) {
  function atualizar() {
    const titulo = document.querySelector('h1')
    titulo.textContent = livro.titulo
    titulo.tabIndex = -1
    titulo.focus()
  }
  const reduzir = matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduzir || !document.startViewTransition) {
    atualizar()
    return
  }
  document.startViewTransition(atualizar)
}
```

## Combine os elementos correspondentes

```css
.livro-selecionado img, .detalhe img.capa {
  view-transition-name: capa-atual;
}
::view-transition-group(capa-atual) {
  animation-duration: 220ms;
}
```

Em cada estado, use o nome em um único elemento visível. Se vários cartões tiverem a mesma identificação, o navegador pode pular o efeito. A classe de seleção deve identificar apenas o cartão de origem. Os pseudo-elementos `::view-transition-old()` e `::view-transition-new()` permitem ajustar a saída e a entrada.

Na navegação entre documentos compatíveis da mesma origem, as duas páginas podem optar por `@view-transition { navigation: auto; }`. Verifique como o botão de voltar preserva a posição. Uma transição agradável não resolve sozinha a restauração do foco, a atualização do título da aba nem o histórico. Teste cada comportamento com o recurso desligado.
