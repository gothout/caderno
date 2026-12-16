Na estante anterior, o Vue inicia a busca e o servidor responde JSON. Quando os dados já estão disponíveis no handler da página, você pode entregá-los diretamente como props usando o Inertia. Vamos adaptar a página inicial do esqueleto Laravel Go para Vue em um laboratório separado.

## Veja o caminho dos dados

Na linha `main`, o projeto inicial usa React. A rota de boas-vindas aponta para `handlers/welcome` e o handler retorna uma página chamada `Welcome` com a propriedade `laravelVersion`. O middleware do grupo web prepara a navegação com Inertia. A primeira requisição recebe o documento HTML. Nas visitas seguintes feitas pelos componentes de navegação do Inertia, o cliente pode receber apenas os dados de página.

Para experimentar, use uma cópia de estudo da aplicação Go ao lado de `go-framework` e mantenha a estante Vue anterior como está. Se o laboratório ainda não tiver banco e tabelas de sessão, configure `SESSION_DRIVER=file` no arquivo local `.env` deste exercício. Mantenha a chave gerada na instalação e confirme que a pasta `storage` é gravável.

## Adapte a entrada do cliente

Na pasta da cópia Go, instale o adaptador Vue para Inertia 3. O esqueleto já inclui o plugin `@inertiajs/vite`. A [configuração do cliente Inertia](https://laravel.com/inertia/docs/client-side-setup) detalha a resolução automática das páginas.

```shell
npm install vue@3 @vitejs/plugin-vue@6 @inertiajs/vue3@3
```

Em `vite.config.ts`, substitua a importação do plugin de React por `import vue from "@vitejs/plugin-vue"`, troque a chamada `react()` por `vue()` e mude a entrada `resources/js/app.tsx` para `resources/js/app.js`. Preserve `inertia()` e as outras configurações.

Crie `resources/js/app.js` com esta inicialização.

```js
import { createInertiaApp } from "@inertiajs/vue3";

createInertiaApp({ serverHead: true });
```

Em `resources/views/app.html`, mude o idioma para `pt-BR`. Remova a chamada `{{viteReactRefresh}}`. No lugar da chamada anterior de `vite`, carregue a entrada nova. Preserve as expressões `{{.Head}}` e `{{.Body}}`.

```html
{{vite "resources/js/app.js"}}
```

## Receba uma propriedade enviada pelo Go

Crie `resources/js/pages/Welcome.vue`. A correspondência entre o nome da página e o arquivo diferencia maiúsculas de minúsculas em sistemas como Linux.

```vue
<script setup>
defineProps({ laravelVersion: String });
</script>

<template>
  <main>
    <h1>Estante com Inertia</h1>
    <p>Laravel Go {{ laravelVersion }}</p>
  </main>
</template>
```

O esqueleto também indica uma página para falhas. Crie `resources/js/pages/Error.vue` com as propriedades recebidas por essa tela.

```vue
<script setup>
defineProps({ status: Number, message: String });
</script>

<template>
  <main><h1>Erro {{ status }}</h1><p>{{ message }}</p></main>
</template>
```

Compile e inicie a cópia em uma porta independente. Abra `http://127.0.0.1:8010/`. A versão exibida veio do Go sem uma chamada de `fetch` escrita por você.

```shell
npm run build
go run . serve --host 127.0.0.1 --port 8010
```

### Experimente e confira

No handler de boas-vindas, adicione o par `"meta": 20` ao mapa `inertia.Props`. Declare `meta: Number` junto da propriedade de versão e mostre `<p>Meta de {{ meta }} minutos</p>`. Recompile os arquivos e reinicie o servidor. A página deve apresentar vinte minutos. Envie apenas os dados que o visitante pode ver, pois as propriedades também chegam ao navegador.
