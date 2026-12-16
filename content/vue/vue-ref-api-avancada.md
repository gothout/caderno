Um leitor de arquivos grandes pode receber documentos imutáveis de outra biblioteca. Nesse caso, observar cada seção do documento pode ser desnecessário. Acompanhe a troca de documento e organize os efeitos para que a sessão inteira possa ser encerrada.

## Controle a profundidade

- [`shallowRef()`](https://vuejs.org/api/reactivity-advanced.html#shallowref) acompanha a substituição de `.value` sem converter profundamente o objeto recebido.
- [`triggerRef()`](https://vuejs.org/api/reactivity-advanced.html#triggerref) avisa os dependentes de uma shallow ref depois de uma mutação interna. Prefira substituir a raiz quando possível.
- [`customRef()`](https://vuejs.org/api/reactivity-advanced.html#customref) entrega `track` e `trigger` a uma fábrica que devolve `get` e `set`. Permite controlar, por exemplo, quando uma edição com atraso avisa os leitores.
- [`shallowReactive()`](https://vuejs.org/api/reactivity-advanced.html#shallowreactive) acompanha só propriedades da raiz e mantém os valores internos como foram fornecidos.
- [`shallowReadonly()`](https://vuejs.org/api/reactivity-advanced.html#shallowreadonly) impede escrita apenas na raiz. Objetos internos ainda podem ser alterados por quem tem acesso a eles.
- [`toRaw()`](https://vuejs.org/api/reactivity-advanced.html#toraw) recupera o objeto original de um Proxy Vue. Use temporariamente e evite manter versões bruta e reativa como identidades distintas.
- [`markRaw()`](https://vuejs.org/api/reactivity-advanced.html#markraw) marca uma raiz para que ela não seja convertida em Proxy. Útil para uma instância complexa de uma biblioteca externa.

## Agrupe os efeitos de uma sessão

```js
import { effectScope, shallowRef, watchEffect, onScopeDispose } from 'vue'

export function abrirSessao(inicial) {
  const escopo = effectScope()
  const documento = shallowRef(inicial)
  escopo.run(() => {
    watchEffect(() => console.log(documento.value.titulo))
    const timer = setInterval(() => console.log('Sessão ativa'), 60000)
    onScopeDispose(() => clearInterval(timer))
  })
  return { documento, fechar: () => escopo.stop() }
}
```

- [`effectScope()`](https://vuejs.org/api/reactivity-advanced.html#effectscope) cria um escopo que reúne efeitos iniciados durante `run`. `stop` encerra os efeitos ligados ao grupo.
- [`getCurrentScope()`](https://vuejs.org/api/reactivity-advanced.html#getcurrentscope) consulta o escopo ativo ou devolve `undefined` quando não há um.
- [`onScopeDispose()`](https://vuejs.org/api/reactivity-advanced.html#onscopedispose) registra limpeza no escopo atual. É útil em composables que também funcionam fora de componentes.

Troque o documento pela raiz, aguarde uma atualização e chame `fechar`. Novas trocas devem deixar de produzir registros. Se a sessão precisar sobreviver ao escopo pai, use um escopo destacado e defina explicitamente quem vai encerrá-lo.
