Escolha o menor teste capaz de detectar a falha. Uma regra que calcula atraso pode receber datas em um teste unitário. Um botão precisa de um teste de componente para conferir interação e eventos. O caminho que vai do login à reserva gravada exige navegador e serviços integrados em um teste de ponta a ponta.

## Verifique o contrato de um componente

Use o `Cartao.vue` que recebe `titulo` e emite `reservar`. Em um projeto com Vitest, Vue Test Utils e jsdom, crie `Cartao.spec.js` ao lado do componente.

```js
// @vitest-environment jsdom
import { test, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import Cartao from './Cartao.vue'

test('identifica o livro e comunica uma reserva', async () => {
  const tela = mount(Cartao, { props: { titulo: 'Marés' } })
  expect(tela.get('h2').text()).toBe('Marés')
  await tela.get('button').trigger('click')
  expect(tela.emitted('reservar')).toHaveLength(1)
  tela.unmount()
})
```

O teste observa o mesmo título que aparece na tela e o evento que o pai recebe. Renomear uma função interna preserva essas expectativas. Troque o evento por outro nome para confirmar que a falha é detectada.

## Trate cada espera no lugar certo

Aguarde ações como `trigger` para dar tempo à atualização do Vue. Para promessas de rede simuladas, resolva a resposta controlada e use `flushPromises` quando necessário. Evite esperar um número arbitrário de segundos.

Um DOM simulado não mede a página como um navegador real. Teste rolagem, foco, tamanho e navegação completa no navegador. Consulte os [exemplos de Vue Test Utils](https://test-utils.vuejs.org/guide/) para escolher entre montagem completa e substitutos de dependências.
