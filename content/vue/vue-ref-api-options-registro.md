Uma ficha pode ter um nome para aparecer no Devtools, registrar uma capa interna e instalar um comportamento em um campo. Cada opção tem um papel independente. O nome da ficha não registra a capa nem a disponibiliza automaticamente em outras telas.

## Mapa das opções

- [`name`](https://vuejs.org/api/options-misc.html#name) identifica o componente na depuração, em referências recursivas e em filtros de `KeepAlive`. O compilador pode inferir o nome de um SFC a partir do arquivo.
- [`inheritAttrs`](https://vuejs.org/api/options-misc.html#inheritattrs) controla a aplicação automática de atributos externos à raiz. Defina `false` para escolher o destino via `$attrs`.
- [`components`](https://vuejs.org/api/options-misc.html#components) associa nomes locais a definições de componentes utilizáveis no template atual.
- [`directives`](https://vuejs.org/api/options-misc.html#directives) registra comportamentos de DOM locais. A chave `selecionar` corresponde a `v-selecionar` no template.

## Controle um campo composto

```vue
<script>
import Selo from './Selo.vue'

export default {
  name: 'CampoCodigo',
  inheritAttrs: false,
  components: { Selo },
  directives: {
    selecionar: {
      mounted(el, binding) {
        if (binding.value) el.select()
      }
    }
  },
  props: { selecionarAoAbrir: Boolean }
}
</script>

<template>
  <label>
    <Selo texto="Código" />
    <input v-bind="$attrs" v-selecionar="selecionarAoAbrir">
  </label>
</template>
```

Use `<CampoCodigo value="L-8" id="livro" selecionar-ao-abrir />`. A prop controla a diretiva. O valor e o identificador seguem para o input. Retire a prop e compare a seleção inicial. Em um formulário grande, evite tomar o foco automaticamente de alguém que já começou a digitar em outro campo.
