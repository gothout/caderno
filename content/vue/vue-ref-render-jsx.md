Uma função de renderização produz VNodes com JavaScript. `h` recebe o tipo do nó, suas propriedades e os filhos. É útil quando a forma da saída depende de uma estrutura de dados, como um índice de leitura que aceita níveis diferentes de títulos.

## Monte um título com nível controlado

Salve como `Titulo.js`. O setup devolve uma função que lê as props durante cada renderização.

```js
import { defineComponent, h } from 'vue'

export default defineComponent({
  props: { nivel: { type: Number, default: 2 } },
  setup(props, { slots }) {
    return () => {
      const nivel = [2, 3, 4].includes(props.nivel) ? props.nivel : 2
      return h('h' + nivel, { class: 'titulo' }, slots.default?.())
    }
  }
})
```

Ao importar o componente, experimente `<Titulo :nivel="3">Capítulo</Titulo>`. O inspetor mostrará um `h3`. Para criar vários nós iguais, chame `h` para cada posição. Cada VNode representa uma ocorrência única.

## Compare com JSX

Um botão descrito como `h('button', { onClick: salvar }, 'Salvar')` pode ser escrito como `<button onClick={salvar}>Salvar</button>` em JSX. Configure o transformador JSX do Vue e, em TypeScript, preserve o JSX para essa etapa. A [sintaxe JSX e TSX](https://vuejs.org/guide/extras/render-function.html#jsx-tsx) do Vue possui regras próprias.

Um componente funcional simples recebe props e contexto e retorna a descrição da interface diretamente. Prefira um componente com setup se precisar conservar estado e registrar hooks.
