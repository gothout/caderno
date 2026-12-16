Você já viu o trabalho de localizar controles, registrar eventos e redesenhar uma lista em JavaScript. No Vue, você descreve como a tela depende dos dados. Quando o estado muda, o framework atualiza o que depende dele.

## Crie um projeto isolado

Para preservar sua estante original, crie outra pasta com o assistente oficial. Use uma versão LTS recente do Node.js, como a série 24, com npm. No terminal da pasta em que deseja guardar o projeto, execute o primeiro comando.

```shell
npm create vue@latest
```

Escolha `estante-vue` como nome, JavaScript como linguagem e deixe recursos opcionais como roteamento e gerenciador de estado desmarcados neste exercício. Em seguida, entre na pasta criada e inicie o servidor de desenvolvimento.

```shell
cd estante-vue
npm install
npm run dev
```

Abra o endereço impresso pelo Vite. Em `src/main.js`, deixe apenas a criação da aplicação e o ponto de montagem.

```js
import { createApp } from "vue";
import App from "./App.vue";

createApp(App).mount("#app");
```

## Escreva seu primeiro componente

Substitua `src/App.vue` pelo exemplo. O bloco de script prepara os dados, o template descreve a interface e o estilo com escopo atua no componente.

```vue
<script setup>
const titulo = "Minha estante";
</script>

<template>
  <main>
    <h1>{{ titulo }}</h1>
    <p>Escolha a próxima aula.</p>
  </main>
</template>

<style scoped>
main { max-width: 52rem; margin: 2rem auto; font: 1rem/1.6 system-ui; }
</style>
```

As chaves duplas inserem o valor como texto. O compilador transforma esse arquivo de componente em código que o navegador executa. Nos exemplos seguintes, cada componente completo pode ser testado substituindo `App.vue`, salvo quando indicarmos outro arquivo.

### Experimente e confira

Acrescente `const minutos = 20` ao script e `<p>Meta de {{ minutos }} minutos</p>` ao template. Salve o arquivo e confirme se o Vite atualiza a página. Use Ctrl e C no terminal quando quiser encerrar o servidor.
