O núcleo do Vue consegue comparar VNodes sem conhecer o navegador. Para desenhar em outro ambiente, descreva como criar, inserir, mover, alterar e retirar nós daquele ambiente. Uma árvore de objetos em memória permite observar o contrato sem biblioteca gráfica.

## Crie o adaptador

- [`createRenderer()`](https://vuejs.org/api/custom-renderer.html#createrenderer) recebe as operações da plataforma e devolve `render` para atualizar um destino e `createApp` para aplicações completas. O pacote `@vue/runtime-core` fornece a implementação independente do DOM.

```js
import { createRenderer, h } from '@vue/runtime-core'

const criar = (tipo, texto = '') => ({
  tipo, texto, pai: null, filhos: [], props: {}
})
function remover(no) {
  if (!no.pai) return
  const lista = no.pai.filhos
  lista.splice(lista.indexOf(no), 1)
  no.pai = null
}

const { render } = createRenderer({
  createElement: tipo => criar(tipo),
  createText: texto => criar('texto', texto),
  createComment: texto => criar('comentario', texto),
  remove: remover,
  insert(no, pai, antes) {
    remover(no)
    const i = antes ? pai.filhos.indexOf(antes) : pai.filhos.length
    pai.filhos.splice(i, 0, no)
    no.pai = pai
  },
  parentNode: no => no.pai,
  nextSibling(no) {
    const lista = no.pai?.filhos ?? []
    return lista[lista.indexOf(no) + 1] ?? null
  },
  setText(no, texto) { no.texto = texto },
  setElementText(no, texto) {
    for (const filho of [...no.filhos]) remover(filho)
    no.texto = texto
  },
  patchProp(no, chave, anterior, valor) {
    if (valor == null) delete no.props[chave]
    else no.props[chave] = valor
  }
})

const tela = criar('tela')
render(h('linha', { cor: 'azul' }, 'A'), tela)
const primeira = tela.filhos[0]
render(h('linha', { cor: 'verde' }, 'B'), tela)
console.log(primeira === tela.filhos[0], primeira.texto, primeira.props.cor)
render(null, tela)
console.log(tela.filhos.length)
```

## Confira o reaproveitamento

A primeira comparação deve produzir verdadeiro. O texto muda para B e a cor para verde sem recriar a linha. Ao renderizar `null`, o destino termina vazio. O exemplo cobre a árvore simples. Uma implementação real ainda precisa integrar eventos, desenho, recursos da plataforma e eventuais otimizações de conteúdo estático.
