Uma função reutilizável pode aceitar uma fonte de dados em vez de exigir que cada chamador use a mesma estrutura. Normalize a fonte dentro de um contexto reativo para que leituras futuras continuem sendo acompanhadas.

## Converta sem perder a origem

- [`isRef()`](https://vuejs.org/api/reactivity-utilities.html#isref) identifica refs, inclusive as calculadas. Em TypeScript, restringe o tipo após o teste.
- [`unref()`](https://vuejs.org/api/reactivity-utilities.html#unref) lê `.value` de uma ref ou devolve a entrada original. Uma função continua sendo uma função.
- [`toRef()`](https://vuejs.org/api/reactivity-utilities.html#toref) liga uma propriedade de um objeto a uma ref. Também normaliza valores e aceita um getter para criar uma ref de leitura.
- [`toValue()`](https://vuejs.org/api/reactivity-utilities.html#tovalue) desembrulha refs e executa getters. Use quando uma função recebida representa a fonte do valor.
- [`toRefs()`](https://vuejs.org/api/reactivity-utilities.html#torefs) cria refs para as propriedades enumeráveis presentes no momento da chamada. Para uma chave ainda ausente, use `toRef` individualmente.

```js
import { reactive, toRefs, toRef, toValue, computed } from 'vue'
const filtros = reactive({ nome: ' Marés ' })
const { nome } = toRefs(filtros)
const autor = toRef(filtros, 'autor', '')

function normalizar(fonte) {
  return computed(() => toValue(fonte).trim().toLowerCase())
}

const busca = normalizar(nome)
nome.value = ' Contos '
autor.value = 'Lia'
console.log(busca.value, filtros.autor)
```

O resultado contém `contos` e `Lia`. Repita passando `() => filtros.nome` para comprovar que o getter também conserva a conexão. Passar `filtros.nome` diretamente entrega uma fotografia da string naquele instante.

## Investigue o formato recebido

- [`isProxy()`](https://vuejs.org/api/reactivity-utilities.html#isproxy) verifica se a entrada usa um Proxy criado pelas APIs reativas ou de leitura do Vue.
- [`isReactive()`](https://vuejs.org/api/reactivity-utilities.html#isreactive) indica se o objeto possui reatividade. Uma visão readonly de uma origem reativa também pode responder positivamente.
- [`isReadonly()`](https://vuejs.org/api/reactivity-utilities.html#isreadonly) detecta uma visão de leitura, inclusive um computed sem setter.
- [`isShallow()`](https://vuejs.org/api/reactivity-utilities.html#isshallow) identifica estruturas superficiais, como uma `shallowRef`. Uma resposta positiva pede atenção às mudanças internas que podem ficar sem efeito.
