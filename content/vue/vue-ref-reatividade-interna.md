O Vue registra o que uma execução reativa efetivamente leu. Uma propriedade de um Proxy pode interceptar uma leitura ou escrita. Em uma ref, o acesso passa por `.value`. O efeito ativo se associa às leituras realizadas. Uma nova execução pode depender de outro conjunto de propriedades.

## Veja uma dependência sair da lista

```js
import { ref, watchEffect, nextTick } from 'vue'
const publico = ref(true)
const nome = ref('Lia')
const apelido = ref('Leitora')

const parar = watchEffect(() => {
  console.log(publico.value ? apelido.value : nome.value)
})
nome.value = 'Bia'
publico.value = false
await nextTick()
apelido.value = 'Visitante'
await nextTick()
parar()
```

Execute em um módulo JavaScript. A primeira saída é Leitora. A troca de nome, sozinha, ainda não teria efeito. Ao mudar o modo, a execução passa a ler o nome e exibe Bia. A alteração final do apelido deixa de importar.

## Investigue uma atualização

Em desenvolvimento, `onRenderTracked` informa o que a renderização acompanhou e `onRenderTriggered` mostra qual operação pediu outra renderização. Use-os em um componente pequeno e compare com os [hooks de depuração](https://vuejs.org/guide/extras/reactivity-in-depth.html#reactivity-debugging). Inspecione primeiro a propriedade e depois o objeto em que ela vive.

Ao integrar uma biblioteca que controla os próprios dados, mantenha o estado externo em `shallowRef` e substitua a raiz quando a biblioteca avisar que houve mudança. Isso evita aplicar uma segunda camada de proxies a uma estrutura com regras próprias.
