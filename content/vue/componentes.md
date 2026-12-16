Um cartão de aula conhece o título que deve exibir e o botão que a pessoa pode pressionar. O catálogo sabe quais aulas estão concluídas. Divida essas responsabilidades mantendo uma fonte clara para o estado.

## Defina o contrato do cartão

Salve este componente em `src/CartaoAula.vue`. As propriedades entram pelo componente pai e os eventos comunicam uma intenção de mudança.

```vue
<script setup>
const props = defineProps({
  aula: { type: Object, required: true },
  feita: { type: Boolean, default: false }
});
const emitir = defineEmits(["alternar"]);
</script>

<template>
  <article>
    <h2>{{ props.aula.titulo }}</h2>
    <p>{{ props.aula.minutos }} minutos</p>
    <button type="button" :aria-pressed="props.feita"
            @click="emitir('alternar', props.aula.id)">
      {{ props.feita ? "Concluída" : "Marcar conclusão" }}
    </button>
  </article>
</template>
```

## Responda ao evento no catálogo

Use o componente abaixo em `src/App.vue`. Quando o cartão emite o identificador, o pai troca o estado e envia o novo valor para baixo.

```vue
<script setup>
import { ref } from "vue";
import CartaoAula from "./CartaoAula.vue";

const aula = { id: "css", titulo: "Grade", minutos: 20 };
const feitas = ref(new Set());

function alternar(id) {
  if (feitas.value.has(id)) feitas.value.delete(id);
  else feitas.value.add(id);
}
</script>

<template>
  <main>
    <h1>Catálogo</h1>
    <CartaoAula :aula="aula" :feita="feitas.has(aula.id)" @alternar="alternar" />
    <p>Concluídas — {{ feitas.size }}</p>
  </main>
</template>
```

As macros `defineProps` e `defineEmits` são interpretadas pelo compilador em `script setup`. O filho deve tratar suas propriedades como leitura. Mesmo quando recebe um objeto, deixe a atualização do objeto sob responsabilidade do dono.

### Experimente e confira

Substitua a aula única por um array chamado `aulas`. Acrescente `v-for="aula in aulas" :key="aula.id"` ao cartão. Se os registros tiverem identificadores diferentes, você poderá concluir ambos e a contagem chegará a dois.
