Escrever uma render function dá controle sobre as propriedades e os filhos de cada nó. Use os helpers do Vue ao combinar atributos públicos com os padrões internos do componente. Um simples espalhamento de objetos pode sobrescrever uma classe ou um handler de mesmo nome.

## Construção e resolução

- [`h()`](https://vuejs.org/api/render-function.html#h) cria um VNode a partir de uma tag ou componente, propriedades e filhos. Para componentes, uma função ou objeto de funções descreve slots.
- [`mergeProps()`](https://vuejs.org/api/render-function.html#mergeprops) mescla objetos de propriedades e trata especialmente `class`, `style` e listeners com o mesmo nome.
- [`cloneVNode()`](https://vuejs.org/api/render-function.html#clonevnode) gera uma cópia de um VNode, aceitando propriedades adicionais. Prefira copiar a modificar o nó recebido.
- [`isVNode()`](https://vuejs.org/api/render-function.html#isvnode) verifica se o valor representa um VNode.
- [`resolveComponent()`](https://vuejs.org/api/render-function.html#resolvecomponent) procura um componente por nome no contexto atual. Quando você já possui a definição importada, entregue-a diretamente a `h`.
- [`resolveDirective()`](https://vuejs.org/api/render-function.html#resolvedirective) procura uma diretiva registrada por nome. Faça a resolução durante o setup ou a renderização.
- [`withDirectives()`](https://vuejs.org/api/render-function.html#withdirectives) associa a um nó uma lista de diretivas com valor, argumento e modificadores.
- [`withModifiers()`](https://vuejs.org/api/render-function.html#withmodifiers) adapta um handler a modificadores de evento como `stop` e `prevent`.

## Crie um botão que preserva listeners

```js
import { defineComponent, h, mergeProps, withModifiers } from 'vue'

export default defineComponent({
  inheritAttrs: false,
  setup(props, { attrs, slots }) {
    const registrar = withModifiers(() => console.log('Consulta'), ['stop'])
    return () => h('button', mergeProps({
      type: 'button',
      class: 'consulta',
      onClick: registrar
    }, attrs), slots.default?.() ?? ['Consultar'])
  }
})
```

Passe uma segunda classe e um listener ao botão. O inspetor deve mostrar ambas as classes. O registro interno e a ação externa podem rodar no mesmo clique. `stop` controla a propagação para os ancestrais do DOM. Teste o que acontece ao trocar `mergeProps` por uma cópia convencional e compare quais propriedades permaneceram.
