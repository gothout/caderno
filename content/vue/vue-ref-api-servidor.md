Se a composição do documento depende de informações coletadas durante a renderização, receber a string completa simplifica a etapa final. Para começar a entregar conteúdo enquanto outras partes são preparadas, escolha uma API de streaming compatível com o servidor.

## Escolha o destino da saída

- [`renderToString()`](https://vuejs.org/api/ssr.html#rendertostring) devolve uma promessa com a marcação completa da aplicação ou do VNode. Aceita um objeto de contexto por requisição.
- [`renderToNodeStream()`](https://vuejs.org/api/ssr.html#rendertonodestream) produz um stream legível de Node.js. Confira a distribuição usada pelo renderizador ao executar em ESM.
- [`pipeToNodeWritable()`](https://vuejs.org/api/ssr.html#pipetonodewritable) escreve em um destino Node.js gravável, como uma resposta HTTP. É a alternativa para ambientes em que a criação direta do stream legível não está disponível.
- [`renderToWebStream()`](https://vuejs.org/api/ssr.html#rendertowebstream) gera um ReadableStream da Web para runtimes compatíveis.
- [`pipeToWebWritable()`](https://vuejs.org/api/ssr.html#pipetowebwritable) envia o conteúdo a um WritableStream da Web fornecido pelo chamador.
- [`renderToSimpleStream()`](https://vuejs.org/api/ssr.html#rendertosimplestream) aceita uma interface simples com `push` para fragmentos e `destroy` para falhas. Um fragmento nulo indica o fim.

## Mantenha dados por requisição

- [`useSSRContext()`](https://vuejs.org/api/ssr.html#usessrcontext) consulta durante a renderização no servidor o contexto daquela resposta. Importe esse helper de `vue` e as funções de renderização de `vue/server-renderer`.
- [`data-allow-mismatch`](https://vuejs.org/api/ssr.html#data-allow-mismatch) permite uma divergência de hidratação esperada em Vue 3.5 ou posterior. Restrinja a categoria, como `text`, `class` ou `attribute`, e investigue primeiro a origem da diferença.

```js
import { createSSRApp, h, useSSRContext } from 'vue'
import { renderToString } from 'vue/server-renderer'

export async function renderizar(titulo) {
  const contexto = {}
  const app = createSSRApp({
    setup() {
      useSSRContext().titulo = titulo
      return () => h('h1', titulo)
    }
  })
  const html = await renderToString(app, contexto)
  return { html, titulo: contexto.titulo }
}
```

Execute a função com dois títulos diferentes em paralelo. Cada retorno deve conservar o título correto. Caso use o título também em outra parte do documento, aplique o escape apropriado àquele destino. Em streaming, defina status e cabeçalhos antes de iniciar o envio.
