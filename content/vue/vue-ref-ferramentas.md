Um projeto Vue pode passar por várias ferramentas antes de chegar à tela. Vite resolve módulos e entrega as mudanças durante o desenvolvimento. O plugin de Vue processa SFCs. A extensão Vue - Official fornece navegação, sugestões e diagnósticos no editor. Vue Devtools permite examinar as instâncias em execução.

## Descubra os comandos disponíveis

```shell
npm run
npm ls vue @vitejs/plugin-vue vite
npm run dev
```

O primeiro comando lista os scripts declarados em `package.json`. Confira se há tarefas de testes, lint e verificação de tipos. Em um projeto com TypeScript, a transformação rápida feita no desenvolvimento pode funcionar mesmo com uma prop de tipo incorreto. Use o script de verificação configurado com `vue-tsc`.

## Localize a origem de uma falha

1. Se a página não chega a abrir, leia o primeiro erro no terminal e confira nome do arquivo, import e fechamento das tags.
2. Se ela abre sem dados, examine a requisição em Network. Compare o formato do JSON retornado pelo Go com o esperado pela prop.
3. Com o dado correto, abra a [árvore de componentes](https://vuejs.org/guide/scaling-up/tooling.html#browser-devtools), selecione a instância e inspecione props e estado.
4. Se o valor está certo e o elemento não aparece, inspecione a condição no template e o estilo calculado.

O ESLint pode sinalizar construções inválidas e o formatador mantém o código consistente. Execute também a compilação de produção ao testar uma integração com o backend. Ela revela caminhos de arquivos e variáveis que o servidor de desenvolvimento pode mascarar.
