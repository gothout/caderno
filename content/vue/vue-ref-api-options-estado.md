A Options API separa cada papel em uma chave do objeto de configuração. A instância combina essas chaves e torna o resultado acessível por `this`. Use nomes diferentes para as entradas, os cálculos e os métodos.

## Estado observável e interface pública

- [`data`](https://vuejs.org/api/options-state.html#data) é uma função que cria o estado inicial de cada instância. Declare desde o início os campos que a interface vai acompanhar.
- [`props`](https://vuejs.org/api/options-state.html#props) descreve as entradas vindas do pai com tipo, valor padrão, obrigatoriedade e validação opcional.
- [`computed`](https://vuejs.org/api/options-state.html#computed) reúne propriedades calculadas. Cada getter acompanha suas leituras reativas e pode ter um setter associado.
- [`methods`](https://vuejs.org/api/options-state.html#methods) reúne funções ligadas à instância. Prefira métodos comuns para acessar `this`.
- [`watch`](https://vuejs.org/api/options-state.html#watch) associa mudanças de propriedades a efeitos. Permite caminhos simples como `'filtro.nome'` e opções como `immediate` e `deep`.
- [`emits`](https://vuejs.org/api/options-state.html#emits) declara os eventos públicos e pode validar seus argumentos em desenvolvimento.
- [`expose`](https://vuejs.org/api/options-state.html#expose) limita as propriedades próprias visíveis externamente por uma ref do pai. O template do componente continua usando os demais membros.

## Escreva uma paginação com limite

```vue
<script>
export default {
  props: { total: { type: Number, required: true } },
  emits: ['mudar'],
  expose: ['primeira'],
  data() { return { pagina: 1 } },
  computed: {
    ultima() { return Math.max(1, Math.ceil(this.total / 10)) }
  },
  methods: {
    primeira() { this.pagina = 1 }
  },
  watch: {
    pagina(n) { this.$emit('mudar', n) },
    ultima(n) { this.pagina = Math.min(this.pagina, n) }
  }
}
</script>

<template>
  <button :disabled="pagina >= ultima" @click="pagina++">Avançar</button>
  <p>{{ pagina }} de {{ ultima }}</p>
</template>
```

Comece com 32 registros, avance até a quarta página e reduza o total para nove. O watcher de `ultima` corrige a posição e a mudança dispara o evento. Se a página já for válida, o ajuste mantém o valor atual.
