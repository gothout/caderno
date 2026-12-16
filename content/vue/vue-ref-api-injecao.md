Uma biblioteca pode oferecer um serviço configurado pela aplicação e também funcionar em uma ferramenta de linha de comando. O primeiro passo é descobrir se faz sentido consultar o Vue naquele ponto. O segundo é verificar se alguém forneceu o serviço.

## As três operações

- [`provide()`](https://vuejs.org/api/composition-api-dependency-injection.html#provide) associa uma chave string ou Symbol a um valor para os descendentes da instância atual. Use no setup síncrono.
- [`inject()`](https://vuejs.org/api/composition-api-dependency-injection.html#inject) busca o valor de um ancestral ou da aplicação. Aceita um padrão e pode chamar uma fábrica quando o terceiro argumento é `true`.
- [`hasInjectionContext()`](https://vuejs.org/api/composition-api-dependency-injection.html#has-injection-context) verifica se existe um contexto em que a injeção pode ser consultada. Um contexto válido ainda pode estar sem a chave solicitada.

```js
import { hasInjectionContext, inject, provide } from 'vue'

const chaveMoeda = Symbol('formatador')
const criar = moeda => new Intl.NumberFormat('pt-BR', {
  style: 'currency', currency: moeda
})

export function fornecerMoeda(moeda) {
  provide(chaveMoeda, criar(moeda))
}
export function obterFormatador() {
  if (!hasInjectionContext()) return criar('BRL')
  return inject(chaveMoeda, () => criar('BRL'), true)
}
```

## Confira a busca por proximidade

Chame `fornecerMoeda('EUR')` em um ancestral e `obterFormatador().format(12)` no setup do filho. Um provedor intermediário pode redefinir a moeda apenas para seu ramo. Fora do Vue, a função produz o padrão em reais.

Escolha padrões para dependências realmente opcionais. Quando um serviço é essencial, lance um erro claro ao detectar a ausência da chave. Em TypeScript, compartilhe a chave com `InjectionKey` para relacionar o tipo fornecido ao tipo esperado pelos consumidores.
