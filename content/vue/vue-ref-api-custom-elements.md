Um Custom Element possui uma tag externa que a página hospedeira conhece. O componente Vue pode renderizar dentro de um Shadow DOM para manter estilos e detalhes internos separados do documento. O elemento externo é o host.

## Construtor e acesso ao ambiente

- [`defineCustomElement()`](https://vuejs.org/api/custom-elements.html#definecustomelement) transforma uma definição de componente em um construtor de elemento nativo. Opções como `styles` e `configureApp` configuram a apresentação e a aplicação daquela instância.
- [`useHost()`](https://vuejs.org/api/custom-elements.html#usehost) retorna o elemento hospedeiro no contexto de um Custom Element. Pode ser usado no setup para associar comportamento ao próprio host.
- [`useShadowRoot()`](https://vuejs.org/api/custom-elements.html#useshadowroot) consulta o Shadow Root do elemento atual. Verifique sua existência se o componente também funciona com `shadowRoot: false`.
- [`this.$host`](https://vuejs.org/api/custom-elements.html#this-host) expõe o hospedeiro em componentes escritos com a Options API.

## Reaja a eventos do próprio controle

```js
import { defineCustomElement, h, useHost, useShadowRoot } from 'vue'

const Selo = defineCustomElement({
  props: { titulo: String },
  styles: ['button { font: inherit; color: #064; }'],
  setup(props) {
    const host = useHost()
    const sombra = useShadowRoot()
    function mostrar() {
      console.log(host?.localName, sombra?.activeElement?.localName)
    }
    return () => h('button', { onClick: mostrar }, props.titulo)
  }
})

if (!customElements.get('selo-leitura')) {
  customElements.define('selo-leitura', Selo)
}
```

Insira `<selo-leitura titulo="Lido"></selo-leitura>` no documento. Use o teclado para focar e ativar o botão. Compare o elemento ativo do documento com o elemento ativo interno. Os helpers de host e sombra foram introduzidos no Vue 3.5.

Se o documento usa uma política de estilos com nonce, o construtor aceita essa configuração para os estilos inseridos na raiz de sombra. O valor deve vir da política definida pelo servidor para aquela resposta.
