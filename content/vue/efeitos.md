Uma busca calculada pode ser refeita a qualquer momento. Salvar uma preferência, iniciar um temporizador e registrar um evento da janela alteram algo fora desse cálculo. Esses efeitos precisam ter um momento de início e, às vezes, de encerramento.

## Observe uma preferência

```vue
<script setup>
import { onMounted, onUnmounted, ref, watch } from "vue";

const tamanho = ref(18);
const aviso = ref("");
const largura = ref(0);

function medir() {
  largura.value = window.innerWidth;
}

onMounted(() => {
  medir();
  window.addEventListener("resize", medir);
  try {
    const salvo = Number(localStorage.getItem("estante:fonte"));
    if (salvo >= 16 && salvo <= 28) tamanho.value = salvo;
  } catch {
    aviso.value = "Preferências locais indisponíveis.";
  }
});

watch(tamanho, (valor, anterior, limpar) => {
  const timer = setTimeout(() => {
    try {
      localStorage.setItem("estante:fonte", String(valor));
      aviso.value = "Tamanho salvo.";
    } catch {
      aviso.value = "Não foi possível salvar.";
    }
  }, 300);
  limpar(() => clearTimeout(timer));
});

onUnmounted(() => window.removeEventListener("resize", medir));
</script>

<template>
  <main>
    <label>Tamanho
      <input type="range" min="16" max="28" v-model.number="tamanho">
    </label>
    <p :style="{ fontSize: tamanho + 'px' }">Largura atual de {{ largura }} px.</p>
    <p role="status">{{ aviso }}</p>
  </main>
</template>
```

O gancho de montagem roda depois de inserir o componente na página. O observador `watch` reage a mudanças na referência. Um novo valor aciona a limpeza anterior e evita gravar cada movimento do controle. Ao desmontar, a mesma função usada para registrar a escuta da janela permite removê-la.

### Experimente e confira

Acrescente um botão para restaurar a preferência com `@click="tamanho = 18"`. Mude o tamanho, restaure, espere um instante e recarregue. Se o armazenamento local estiver disponível, o valor deve ser 18. Inspecione a chave no navegador para confirmar.
