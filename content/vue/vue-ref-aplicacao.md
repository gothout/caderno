O HTML inicial reserva um lugar para a interface, por exemplo `<div id="estante"></div>`. No arquivo de entrada, `createApp` prepara uma aplicação a partir de um componente raiz. Até chamar `mount`, nenhuma tela aparece.

## Configure antes de montar

Imagine duas áreas independentes, uma estante e um painel de atendimento. Este é o arquivo de entrada da primeira. O componente `App.vue` pode receber a propriedade `paginaInicial` e seus descendentes podem consultar a configuração fornecida pela aplicação.

```js
import { createApp } from 'vue'
import App from './App.vue'

const app = createApp(App, { paginaInicial: 1 })
app.provide('idioma', 'pt-BR')
app.config.errorHandler = (erro, instancia, origem) => {
  console.error(origem, erro)
}
const raiz = app.mount('#estante')
```

O retorno de `mount` é a instância pública da raiz. Guarde `app` se precisar chamar `app.unmount()` ao retirar essa área da página. Cada instância da aplicação admite uma montagem. Para montar outra vez, crie uma nova.

## Defina o limite de cada área

O elemento de montagem permanece no documento. Na montagem comum o Vue substitui seu conteúdo. Evite colocar ali uma navegação controlada por outro programa. Em uma página renderizada pelo Vue no servidor, use `createSSRApp` para reaproveitar a marcação durante a hidratação.

Faça um segundo teste com [duas instâncias](https://vuejs.org/guide/essentials/application.html#multiple-application-instances) em elementos vizinhos. Registre um componente global apenas na primeira e tente usá-lo na segunda. A ausência do registro ilustra por que cada área precisa receber seus próprios plugins e configurações.
