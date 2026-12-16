O servidor Vue pode estar na porta 5173 e o Laravel Go na 8000. Como a porta faz parte da origem, uma chamada direta entre esses endereços depende das permissões de compartilhamento entre origens. Em desenvolvimento, o Vite pode encaminhar as chamadas do catálogo.

## Configure o servidor de desenvolvimento

No projeto `estante-vue`, localize `vite.config.js`. Para este laboratório, que usa apenas importações relativas, salve a configuração mínima abaixo. Se preferir preservar plugins ou aliases já existentes, acrescente apenas a propriedade `server` à configuração atual.

```js
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

export default defineConfig({
  plugins: [vue()],
  server: {
    proxy: {
      "/api": {
        target: "http://127.0.0.1:8000",
        changeOrigin: true
      }
    }
  }
});
```

Em outro terminal, rode `npm run dev` dentro da pasta do Vue. Abra o endereço que o Vite imprimir seguido de `/api/aulas`. O navegador faz a chamada para a mesma origem da interface. O Vite envia a solicitação ao servidor Go, incluindo o caminho original.

## Troque o arquivo pela rota

No exemplo de `App.vue` da aula de composables, substitua `useAulas("/aulas.json")` por `useAulas()`. A função usará seu endereço padrão. Recarregue a interface e confira a aba Rede. Examine a URL solicitada, o código HTTP, o tipo de conteúdo e o corpo da resposta.

O encaminhamento do Vite existe durante o desenvolvimento. A etapa de publicação precisa organizar o caminho da API no servidor que entrega a interface.

### Experimente e confira

Pare apenas o processo Go e atualize a página. O erro deve ficar visível. Reinicie o Go e clique para repetir. Se aparecer uma página HTML no lugar de JSON, confira a configuração, o endereço aberto e se não há uma segunda instância do Vite em outra porta.
