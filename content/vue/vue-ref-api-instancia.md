Na Options API, `this` representa a instância pública durante os métodos e hooks. Os membros internos de uso público começam com cifrão. Prefira comunicar dados por props e eventos. Consulte a instância diretamente para operações locais que realmente dependem da renderização.

## O que a instância disponibiliza

- [`$data`](https://vuejs.org/api/component-instance.html#data) é o objeto reativo criado pela opção de dados. Suas propriedades também aparecem diretamente em `this`.
- [`$props`](https://vuejs.org/api/component-instance.html#props) reúne as props declaradas com os valores recebidos pelo componente.
- [`$el`](https://vuejs.org/api/component-instance.html#el) aponta para o nó raiz após a montagem. Com várias raízes pode ser um marcador. Uma template ref identifica melhor o elemento desejado.
- [`$options`](https://vuejs.org/api/component-instance.html#options) permite consultar as opções resolvidas, inclusive as recebidas de mixins e extensões.
- [`$parent`](https://vuejs.org/api/component-instance.html#parent) indica a instância pública do pai ou `null` quando não existe pai.
- [`$root`](https://vuejs.org/api/component-instance.html#root) aponta para a raiz da árvore da aplicação. Evite usá-la como armazenamento compartilhado.
- [`$slots`](https://vuejs.org/api/component-instance.html#slots) contém as funções de slot entregues pelo pai.
- [`$refs`](https://vuejs.org/api/component-instance.html#refs) reúne os elementos e componentes registrados por `ref`. O conteúdo pode mudar durante a montagem e desmontagem.
- [`$attrs`](https://vuejs.org/api/component-instance.html#attrs) contém atributos e listeners externos que não foram consumidos pelo contrato de props e eventos.

## Métodos disponíveis

- [`$watch()`](https://vuejs.org/api/component-instance.html#watch) cria uma observação durante a execução. Aceita um caminho simples ou uma função de leitura e devolve um controle para interrompê-la.
- [`$emit()`](https://vuejs.org/api/component-instance.html#emit) envia um evento e seus argumentos ao listener do pai.
- [`$forceUpdate()`](https://vuejs.org/api/component-instance.html#forceupdate) solicita uma nova renderização. Investigue primeiro se houve perda da ligação reativa.
- [`$nextTick()`](https://vuejs.org/api/component-instance.html#nexttick) aguarda a atualização pendente do DOM, com a instância ligada ao callback quando fornecido.

```vue
<script>
export default {
  emits: ['buscar'],
  data() { return { nome: '' } },
  mounted() {
    this.$watch('nome', valor => this.$emit('buscar', valor.trim()))
  },
  methods: {
    async limpar() {
      this.nome = ''
      await this.$nextTick()
      this.$refs.busca.focus()
    }
  }
}
</script>

<template>
  <input ref="busca" aria-label="Nome" v-model="nome">
  <button @click="limpar">Limpar e pesquisar</button>
</template>
```

Digite um nome e limpe. O pai recebe a busca vazia quando o valor muda. Repetir a limpeza com o campo já vazio mantém o foco, mas não cria uma nova mudança de estado.
