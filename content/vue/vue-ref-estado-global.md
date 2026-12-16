O campo que está sendo editado costuma pertencer ao próprio formulário. O filtro que precisa sobreviver a um link compartilhado cabe na URL. Já a lista de favoritos consultada no cabeçalho e em várias páginas pode morar em uma store.

## Defina uma operação e um valor derivado

Instale `pinia` e registre `app.use(createPinia())` antes da montagem, importando `createPinia` do pacote. Em `stores/favoritos.js`, defina a store.

```js
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

export const useFavoritos = defineStore('favoritos', () => {
  const ids = ref([])
  const total = computed(() => ids.value.length)
  function alternar(id) {
    ids.value = ids.value.includes(id)
      ? ids.value.filter(atual => atual !== id)
      : [...ids.value, id]
  }
  return { ids, total, alternar }
})
```

No setup de uma tela, crie `const favoritos = useFavoritos()`. O template pode ler `favoritos.total` e chamar `favoritos.alternar(7)`. Para desestruturar os dados mantendo a reatividade, use `storeToRefs(favoritos)`. As ações podem ser extraídas diretamente.

## Teste a duração do dado

Marque um título, troque de página e recarregue. A store continua durante a navegação interna, mas uma nova aplicação começa do zero. Sincronize com o servidor quando os favoritos precisarem acompanhar a conta.

Em casos pequenos, um objeto `reactive` com funções de alteração pode bastar. Em SSR, crie o estado por requisição para evitar compartilhar dados entre visitantes. Consulte os [conceitos de Pinia](https://pinia.vuejs.org/core-concepts/) ao organizar várias stores.
