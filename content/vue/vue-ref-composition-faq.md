Em uma tela pequena, separar `data`, `computed` e `methods` facilita reconhecer cada papel. Quando a mesma tela inclui busca, seleção e acompanhamento de leitura, uma alteração de busca pode exigir mudanças distantes umas das outras. A Composition API permite reunir essas peças por funcionalidade.

## Extraia apenas a busca

```js
import { ref, computed, toValue } from 'vue'

export function useBusca(livros) {
  const termo = ref('')
  const visiveis = computed(() => {
    const chave = termo.value.trim().toLocaleLowerCase('pt-BR')
    return toValue(livros).filter(livro =>
      livro.titulo.toLocaleLowerCase('pt-BR').includes(chave))
  })
  return { termo, visiveis }
}
```

Na Options API, adicione `setup(props) { return useBusca(() => props.livros) }` a um componente que já declare a prop `livros`. Os resultados passam a estar disponíveis no template e nos métodos da instância. O sentido inverso exige cuidado. O setup executa antes das opções que inicializam os dados e não recebe `this`.

## Compare as responsabilidades

Uma função comum resolve cálculos sem estado. Um composable organiza estado e efeitos reaproveitáveis. Um componente controla também o que aparece na tela. A extração acima mantém a marcação livre para variar entre uma lista e uma grade.

Diferentemente de funções executadas a cada renderização em outros modelos de interface, o setup roda uma vez por instância. As leituras reativas comandam as atualizações seguintes. As [duas APIs](https://vuejs.org/guide/extras/composition-api-faq.html#relationship-with-options-api) podem conviver durante uma migração gradual.
