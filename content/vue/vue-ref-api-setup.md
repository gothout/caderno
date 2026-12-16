Mesmo sem a sintaxe `<script setup>`, a Composition API pode preparar o comportamento de um componente na opção `setup`. A assinatura distingue as entradas declaradas das demais informações que o componente recebe.

## Entradas e retorno

- [Uso básico](https://vuejs.org/api/composition-api-setup.html#basic-usage) A função roda para cada instância. Devolva um objeto para expor os nomes ao template. As refs retornadas são desembrulhadas no acesso pela instância.
- [Acesso às props](https://vuejs.org/api/composition-api-setup.html#accessing-props) O primeiro argumento reflete atualizações do pai. Para conservar a ligação ao desestruturar em JavaScript comum, use `toRef` ou `toRefs`.
- [Contexto](https://vuejs.org/api/composition-api-setup.html#setup-context) O segundo argumento reúne `attrs`, `slots`, `emit` e `expose`. Ele pode ser desestruturado no parâmetro da função.
- [Retorno de uma render function](https://vuejs.org/api/composition-api-setup.html#usage-with-render-functions) Devolva uma função que constrói VNodes quando preferir gerar a interface no script. Use `expose` para disponibilizar métodos ao pai.

## Exponha uma operação limitada

```js
import { defineComponent, h, ref } from 'vue'

export default defineComponent({
  props: { inicio: { type: Number, default: 1 } },
  emits: ['avancar'],
  setup(props, { emit, expose }) {
    const pagina = ref(props.inicio)
    expose({ reiniciar: () => { pagina.value = props.inicio } })
    return () => h('button', {
      onClick() {
        pagina.value++
        emit('avancar', pagina.value)
      }
    }, 'Página ' + pagina.value)
  }
})
```

O valor inicial é copiado para uma ref própria. Alterar a prop durante a leitura afeta o próximo reinício. Para seguir cada mudança do pai, reveja o contrato e use um valor controlado. O setup comum é síncrono. Um setup assíncrono em componentes de cliente exige um ancestral que coordene a espera com `Suspense`.
