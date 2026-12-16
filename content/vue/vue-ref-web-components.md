Um Custom Element segue a API de elementos do navegador. Depois do registro, o HTML pode usar uma tag própria. Isso permite incorporar um calculador ou um seletor em uma página mantida por outra equipe, inclusive quando o documento é gerado pelo Go.

## Registre e escute um elemento

No módulo de entrada, use um componente `Progresso.ce.vue` que declare a prop `paginas` e emita `avancar` com o número escolhido.

```js
import { defineCustomElement } from 'vue'
import Progresso from './Progresso.ce.vue'

const Controle = defineCustomElement(Progresso)
if (!customElements.get('leitura-progresso')) {
  customElements.define('leitura-progresso', Controle)
}
```

No documento que o recebe, ouça o evento nativo.

```html
<leitura-progresso paginas="10"></leitura-progresso>
<script>
  const controle = document.querySelector('leitura-progresso')
  controle.addEventListener('avancar', evento => {
    const [pagina] = evento.detail
    console.log(pagina)
  })
</script>
```

Eventos emitidos pelo componente tornam-se Custom Events com os argumentos em `detail`. Para dados estruturados, prefira atribuir propriedades JavaScript. A convenção `.ce.vue` permite ao plugin preparar estilos para o Shadow DOM.

## Consuma elementos de outras bibliotecas

Quando o template Vue também usa tags externas, configure `compilerOptions.isCustomElement` no plugin para identificar o prefixo escolhido. Verifique se o elemento espera atributo ou propriedade e use `.prop` quando necessário. Consulte a [integração com Custom Elements](https://vuejs.org/guide/extras/web-components.html#using-custom-elements-in-vue) e confira o isolamento de estilos antes de distribuir o controle.
