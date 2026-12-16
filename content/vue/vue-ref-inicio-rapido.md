O [Playground](https://play.vuejs.org/) permite editar componentes e ver o resultado sem preparar uma máquina. Para continuar um projeto com arquivos separados, dependências fixas e testes, use o criador oficial `create-vue`. Confira os [requisitos de Node.js](https://vuejs.org/guide/quick-start.html#creating-a-vue-application) da versão atual antes de começar.

## Um projeto com Vite

Escolha o nome `estante` e deixe os extras desativados no primeiro teste. O comando inicial cria os arquivos. A instalação baixa as dependências e o servidor de desenvolvimento acompanha as mudanças.

```shell
node --version
npm create vue@latest
cd estante
npm install
npm run dev
```

Abra o endereço exibido no terminal, altere uma frase em `src/App.vue` e salve. A página deve mostrar a mudança. Para conferir o resultado de produção, execute `npm run build` e depois `npm run preview`. O diretório `dist` contém os arquivos a publicar.

## Vue como módulo do navegador

Para uma experiência isolada, salve o exemplo abaixo em `index.html` e sirva a pasta por HTTP. O navegador baixa a distribuição com compilador e interpreta o template que já está no documento.

```html
<div id="aviso">{{ mensagem }}</div>
<script type="module">
  import { createApp } from 'https://unpkg.com/vue@3/dist/vue.esm-browser.js'
  createApp({
    data: () => ({ mensagem: 'Estante aberta' })
  }).mount('#aviso')
</script>
```

A importação direta funciona com módulos JavaScript. Um arquivo `.vue` precisa ser transformado antes de chegar ao navegador. Em produção, fixe uma versão revisada e use a variante de produção. Se a página já vem de um servidor Go, mantenha o restante do documento fora do elemento de montagem.
