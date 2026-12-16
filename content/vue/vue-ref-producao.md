Durante o desenvolvimento, o Vue adiciona diagnósticos e avisos úteis. O pacote de produção pode remover essas verificações. Faça uma avaliação com os arquivos que chegam ao navegador final, incluindo CSS, páginas carregadas sob demanda e chamadas ao backend.

## Confira o pacote gerado

```shell
npm ci
npm run build
npm run preview
```

`npm ci` pressupõe um arquivo de lock compatível com `package.json`. Execute os comandos em uma cópia de desenvolvimento. No Vite, `preview` serve o resultado local para conferência. Ao publicar, configure o servidor que atende o domínio e os caminhos de arquivos gerados.

Abra o site diretamente em uma página interna. Navegue até uma rota assíncrona e faça uma requisição para a API. Inspecione a aba Network. Um arquivo JavaScript que recebe HTML costuma indicar que a regra de fallback do servidor também interceptou os assets.

## Preserve sinais de falha

Antes da montagem, registre um handler que envie apenas informações necessárias para diagnóstico ao mecanismo de monitoramento da aplicação.

```js
app.config.errorHandler = (erro, instancia, origem) => {
  const tipo = erro instanceof Error ? erro.name : 'Erro desconhecido'
  console.error({ tipo, origem, versao: app.version })
}
```

O código só registra localmente. Para produção, associe os eventos à revisão publicada e evite incluir o estado completo do usuário. Confira os [erros em execução](https://vuejs.org/guide/best-practices/production-deployment.html#tracking-runtime-errors). Se estiver usando Vue direto em HTML, selecione explicitamente a distribuição de produção, como `vue.esm-browser.prod.js` para módulos.
