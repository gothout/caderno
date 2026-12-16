Uma prop booleana sem valor padrão explícito normalmente é resolvida para falso quando o pai a omite. Uma prop com valor padrão também ganha um valor interno. Por isso a interface pública de entrada e o objeto já resolvido dentro do componente podem ter tipos diferentes.

## Tipos para dados e props

- [`PropType<T>`](https://vuejs.org/api/utility-types.html#proptype-t) detalha um tipo associado a uma declaração de prop em execução, como uma lista de livros.
- [`MaybeRef<T>`](https://vuejs.org/api/utility-types.html#mayberef) representa um valor de um tipo ou uma ref desse mesmo tipo.
- [`MaybeRefOrGetter<T>`](https://vuejs.org/api/utility-types.html#maybereforgetter) também aceita uma função que devolve o valor. Combine com `toValue` para normalizar a leitura.
- [`ExtractPropTypes<T>`](https://vuejs.org/api/utility-types.html#extractproptypes) extrai o tipo interno após a resolução de props, incluindo booleanos e padrões.
- [`ExtractPublicPropTypes<T>`](https://vuejs.org/api/utility-types.html#extractpublicproptypes) extrai as entradas que o pai precisa ou pode passar ao componente.

```ts
import type { ExtractPropTypes, ExtractPublicPropTypes, PropType } from 'vue'

type Livro = { id: number; titulo: string }
const opcoes = {
  livros: { type: Array as PropType<Livro[]>, required: true },
  compacto: Boolean,
  limite: { type: Number, default: 10 }
} as const

type Entrada = ExtractPublicPropTypes<typeof opcoes>
type Interno = ExtractPropTypes<typeof opcoes>

const entrada: Entrada = { livros: [] }
function quantidade(props: Interno) {
  return Math.min(props.livros.length, props.limite)
}
```

Remova `livros` da entrada e confira o diagnóstico. Dentro de `quantidade`, o limite já tem tipo numérico. A resolução real acontece quando o Vue cria a instância.

## Ampliação de tipos

- [`ComponentCustomProperties`](https://vuejs.org/api/utility-types.html#componentcustomproperties) descreve propriedades adicionais de uma instância, como serviços de um plugin disponíveis em `this`.
- [`ComponentCustomOptions`](https://vuejs.org/api/utility-types.html#componentcustomoptions) permite declarar opções personalizadas na definição dos componentes.
- [`ComponentCustomProps`](https://vuejs.org/api/utility-types.html#componentcustomprops) adiciona props globalmente reconhecidas em componentes. Use apenas quando o contrato for realmente geral.
- [`CSSProperties`](https://vuejs.org/api/utility-types.html#cssproperties) tipa objetos de estilo e pode ser ampliado para incluir propriedades CSS personalizadas.

Uma declaração de módulo informa o editor, mas não instala um plugin nem implementa um serviço. Mantenha tipos e código de instalação na mesma distribuição e confira ambos em um projeto consumidor.
