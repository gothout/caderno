Na renderização no servidor, ou SSR, o servidor executa a aplicação Vue e devolve HTML que já representa uma tela. No navegador, a hidratação associa a lógica e os listeners aos nós existentes. Se a primeira renderização do cliente divergir, o Vue pode precisar reconstruir partes da árvore.

## Use uma fábrica de aplicação

No módulo compartilhado `app.js`, receba os dados iniciais como argumento e crie uma instância por chamada.

```js
import { createSSRApp } from 'vue'
import App from './App.vue'

export function criarApp(titulo) {
  return createSSRApp(App, { titulo })
}
```

No processo JavaScript do servidor, renderize uma instância por requisição.

```js
import { renderToString } from 'vue/server-renderer'
import { criarApp } from './app.js'

export async function gerarPagina(titulo) {
  const html = await renderToString(criarApp(titulo))
  return '<div id="app">' + html + '</div>'
}
```

O exemplo produz só o contêiner. A página completa também deve carregar a entrada do cliente, que chama `criarApp(titulo).mount('#app')` com os mesmos dados iniciais, serializados de forma segura. Um backend Go pode servir dados a esse processo. A renderização Vue no servidor requer uma integração própria.

## Localize diferenças de hidratação

Compare marcação inválida que o navegador corrigiu, valores aleatórios, horário local e dados carregados em momentos diferentes. Acesse `window` na montagem no cliente e isole stores por requisição. Em páginas públicas que mudam só durante publicações, avalie a geração estática. Leia as [práticas de código universal](https://vuejs.org/guide/scaling-up/ssr.html#writing-ssr-friendly-code) antes de compartilhar módulos entre ambientes.
