O mesmo número pode ter significados diferentes em duas tabelas. Descubra primeiro a origem da mensagem e a versão do Vue publicada. Em produção, o terceiro argumento de um handler de erro pode identificar uma etapa por um código curto. Uma falha do compilador aponta para o processamento da marcação.

```js
app.config.errorHandler = (erro, instancia, origem) => {
  console.error({
    vue: app.version,
    componente: instancia?.$options.name,
    origem,
    tipo: erro instanceof Error ? erro.name : 'desconhecido'
  })
}
```

Registre apenas o contexto necessário. Para reproduzir o defeito, use a mesma revisão em desenvolvimento e procure a primeira mensagem completa. Os mapas abaixo seguem o Vue 3.5.47. Confira a tabela oficial ao investigar outra versão.

## Falhas durante a execução

- [Tabela oficial de runtime](https://vuejs.org/error-reference/#runtime-errors) Use esta família para `app.config.errorHandler`, `onErrorCaptured` e `errorCaptured`. Ela indica onde o Vue capturou o erro. A causa concreta aparece na exceção e no caminho de chamadas.

| Código | Onde investigar |
| --- | --- |
| 0 | Inicialização no setup do componente |
| 1 | Expressões e funções que renderizam a tela |
| 2 | Getter observado por um watcher |
| 3 | Callback executado após a mudança observada |
| 4 | Limpeza da execução anterior do watcher |
| 5 | Handler de um evento do navegador |
| 6 | Listener de evento emitido por um componente |
| 7 | Hook associado a um VNode |
| 8 | Hook de uma diretiva |
| 9 | Etapa da transição |
| 10 | Handler de erros da própria aplicação |
| 11 | Handler de avisos da aplicação |
| 12 | Função usada em uma template ref |
| 13 | Carregador de componente assíncrono |
| 14 | Processamento da fila de atualizações |
| 15 | Atualização de um componente |
| 16 | Limpeza registrada na desmontagem da aplicação |
| sp | Preparação assíncrona de `serverPrefetch` |
| bc, c | `beforeCreate` e `created`, respectivamente |
| bm, m | `beforeMount` e `mounted` |
| bu, u | `beforeUpdate` e `updated` |
| bum, um | `beforeUnmount` e `unmounted` |
| a, da | `activated` e `deactivated` |
| ec | Captura de falha em `errorCaptured` |
| rtc, rtg | Rastreamento em `renderTracked` e disparo em `renderTriggered` |

Por exemplo, o código 13 orienta a verificar qual módulo deveria ter sido carregado. Examine a URL e a resposta na aba Network. Um download que falhou tem uma investigação diferente de um problema já dentro do setup.

## Erros de leitura do template

- [Tabela oficial do compilador](https://vuejs.org/error-reference/#compiler-errors) Comece pelo primeiro erro de sintaxe. Uma tag aberta incorretamente pode gerar uma sequência de avisos em linhas seguintes.

| Código | O que revisar |
| --- | --- |
| 0 | Corrija a sintaxe do comentário. |
| 1 | Use CDATA apenas em contexto XML. |
| 2 | Unifique o atributo repetido. |
| 3 | Remova atributos da tag de fechamento. |
| 4, 22 | Confira a posição da barra na tag. |
| 5, 9 | O arquivo terminou antes de completar uma tag. |
| 6 | Termine a seção CDATA. |
| 7 | Complete o comentário interrompido. |
| 8 | Verifique o final do script. |
| 10, 11 | Revise o fechamento ou a abertura do comentário. |
| 12 | Corrija o nome da tag ou escape o sinal de menor usado como texto. |
| 13 | Complete o valor do atributo. |
| 14 | Informe o nome da tag de fechamento. |
| 15 | Separe as partes da marcação com espaço. |
| 16 | Remova a abertura de comentário dentro de outro comentário. |
| 17 | Retire aspas ou sinal de menor do nome do atributo. |
| 18 | Delimite o valor do atributo com aspas apropriadas. |
| 19 | Retire o sinal de igualdade do início do nome. |
| 20 | Procure um caractere nulo no arquivo. |
| 21 | Retire a instrução própria de XML da marcação HTML. |
| 23 | Confira se a tag de fechamento corresponde a uma abertura. |
| 24 | Feche o elemento que ficou aberto. |
| 25 | Complete as chaves da interpolação. |
| 26 | Informe um nome de diretiva válido. |
| 27 | Feche o colchete do argumento dinâmico e confira os espaços. |

## Condições, slots e modelos

| Código | O que revisar |
| --- | --- |
| 28 | Informe a expressão da condição. |
| 29 | Diferencie as chaves dos ramos condicionais. |
| 30 | Coloque a alternativa junto da condição anterior. |
| 31, 32 | Preencha ou corrija a expressão de repetição. |
| 33 | Passe a chave para o próprio template que repete. |
| 34, 35 | Confira a expressão do binding ou do listener. |
| 36 | Aplique a diretiva personalizada a um elemento apropriado fora da saída de slot. |
| 37 | Uniformize o uso de templates para os slots nomeados. |
| 38 | Escolha nomes diferentes para os slots. |
| 39 | Reúna o conteúdo padrão no template default já declarado. |
| 40 | Aplique `v-slot` ao componente ou ao template correspondente. |
| 41 | Preencha a expressão de `v-model`. |
| 42 | Aponte o modelo a um destino que aceite atribuição. |
| 43 | Atualize a origem da lista ou do slot em vez de atribuir à variável local. |
| 44 | Para editar uma prop, use o evento de atualização ou uma ref de `defineModel`. |
| 45 | Use uma ligação gravável para o modelo. |
| 46 | Corrija a expressão JavaScript indicada. |
| 47 | Entregue um único componente ao KeepAlive. |

## Configuração e diretivas do navegador

| Código | O que revisar |
| --- | --- |
| 48, 49 | Confirme se a distribuição do compilador aceita prefixos de identificadores e modo de módulos. |
| 50 | O cache de handlers depende de `prefixIdentifiers`. |
| 51 | Use `scopeId` em modo de módulos. |
| 52 | Migre eventos de VNode antigos para o prefixo `vue:`. |
| 53 | A forma curta sem valor de `v-bind` exige argumento estático. |
| 54, 55 | Informe a expressão de `v-html` e retire os filhos que seriam substituídos. |
| 56, 57 | Informe a expressão de `v-text` e confira se precisa preservar filhos. |
| 58 | Escolha um controle compatível com modelo, como input, textarea ou select. |
| 59 | Em elementos nativos, retire o argumento de `v-model`. |
| 60 | Leia os arquivos selecionados pelo evento de mudança. |
| 61 | Remova o binding de valor que compete com o modelo. |
| 62 | Informe a condição de `v-show`. |
| 63 | Entregue um único filho à transição individual. |
| 64 | Transfira scripts e estilos para os blocos apropriados do SFC. |

Para praticar, compare os dois significados de 2. Na execução, comece pelo getter de um watcher. Na compilação, procure um atributo repetido. Identificar a família correta evita revisar uma área inteira sem relação com a falha.
