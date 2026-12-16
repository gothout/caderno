A Options API oferece mecanismos para distribuir valores pela árvore e outros para combinar definições de componentes. Separe a pergunta sobre onde o dado vive da pergunta sobre quem implementa a lógica.

## Escolha a forma de composição

- [`provide`](https://vuejs.org/api/options-composition.html#provide) recebe um objeto ou uma função que devolve valores disponíveis para os descendentes. A função permite consultar a instância atual.
- [`inject`](https://vuejs.org/api/options-composition.html#inject) faz a busca por uma dependência. Na forma de objeto, use `from` para escolher outra chave e `default` para fornecer uma alternativa.
- [`mixins`](https://vuejs.org/api/options-composition.html#mixins) combina opções de várias definições com as do componente. Hooks podem ser acumulados e opções de mesmo nome podem competir.
- [`extends`](https://vuejs.org/api/options-composition.html#extends) usa uma definição como base. Na combinação de opções, a base funciona de forma semelhante ao primeiro mixin. O setup da base não é composto automaticamente.

## Ofereça um filtro reativo

No ancestral, forneça um objeto pertencente aos dados daquela instância.

```js
export default {
  data() { return { filtros: { idioma: 'pt' } } },
  provide() { return { filtrosDaEstante: this.filtros } },
  methods: {
    alterarIdioma(idioma) { this.filtros.idioma = idioma }
  }
}
```

Em um descendente, faça a associação entre a chave externa e o nome local.

```js
export default {
  inject: {
    filtros: { from: 'filtrosDaEstante', default: () => ({ idioma: 'pt' }) }
  },
  computed: {
    idiomaAtual() { return this.filtros.idioma }
  }
}
```

Altere `filtros.idioma` pelo método do ancestral. O descendente percebe a mudança porque consulta a propriedade reativa do objeto compartilhado. Substituir o objeto inteiro no ancestral deixaria a injeção apontando para o anterior. Quando a raiz precisar mudar, considere fornecer um computed. Para código novo com muita lógica compartilhada, um composable torna mais fácil descobrir a origem dos métodos.
