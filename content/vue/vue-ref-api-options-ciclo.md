Um componente passa pela preparação das opções, montagem, eventuais atualizações e descarte. O valor de `this` muda de utilidade ao longo desse caminho. Registre os hooks como métodos comuns para que o Vue associe a instância corretamente.

## Preparação e montagem

- [`beforeCreate`](https://vuejs.org/api/options-lifecycle.html#beforecreate) roda após a inicialização dos eventos e das props, antes das opções de estado. Se existir `setup`, ele já executou.
- [`created`](https://vuejs.org/api/options-lifecycle.html#created) encontra dados, cálculos, métodos e observadores configurados. Ainda não há DOM montado.
- [`beforeMount`](https://vuejs.org/api/options-lifecycle.html#beforemount) acontece antes da montagem inicial do componente no cliente.
- [`mounted`](https://vuejs.org/api/options-lifecycle.html#mounted) permite acessar os nós da primeira renderização e os filhos síncronos montados.

```vue
<script>
export default {
  data() { return { consultas: 0 } },
  created() { console.log('Estado inicial', this.consultas) },
  mounted() { console.log('Botão', this.$refs.acao.textContent) },
  beforeUpdate() { console.log('Antes', this.$refs.acao.textContent) },
  updated() { console.log('Depois', this.$refs.acao.textContent) }
}
</script>

<template>
  <button ref="acao" @click="consultas++">Consultas: {{ consultas }}</button>
</template>
```

## Atualização e encerramento

- [`beforeUpdate`](https://vuejs.org/api/options-lifecycle.html#beforeupdate) precede a alteração do DOM em uma atualização. No exemplo, ainda é possível ler a contagem antiga no botão.
- [`updated`](https://vuejs.org/api/options-lifecycle.html#updated) ocorre após a atualização do DOM. Evite alterar continuamente o estado que causou a renderização.
- [`beforeUnmount`](https://vuejs.org/api/options-lifecycle.html#beforeunmount) é a última oportunidade de usar a instância plenamente ativa antes do descarte.
- [`unmounted`](https://vuejs.org/api/options-lifecycle.html#unmounted) ocorre depois da desmontagem dos filhos. Libere recursos externos que continuariam em execução.

## Situações especiais

- [`errorCaptured`](https://vuejs.org/api/options-lifecycle.html#errorcaptured) recebe erros de descendentes e pode interromper sua propagação retornando `false`.
- [`renderTracked`](https://vuejs.org/api/options-lifecycle.html#rendertracked) mostra em desenvolvimento as leituras reativas feitas durante a renderização.
- [`renderTriggered`](https://vuejs.org/api/options-lifecycle.html#rendertriggered) indica em desenvolvimento a operação que pediu nova renderização.
- [`activated`](https://vuejs.org/api/options-lifecycle.html#activated) é chamado ao inserir ou reativar o componente no contexto de `KeepAlive`.
- [`deactivated`](https://vuejs.org/api/options-lifecycle.html#deactivated) acompanha a saída da árvore ativa e o descarte de componentes mantidos em cache.
- [`serverPrefetch`](https://vuejs.org/api/options-lifecycle.html#serverprefetch) permite ao servidor esperar uma promessa antes de renderizar. Os hooks de montagem do navegador ficam de fora dessa etapa.

Experimente substituir o botão por um filho montado condicionalmente. Registre as mensagens nos dois níveis e confira em que momento o pai já consegue consultar o filho.
