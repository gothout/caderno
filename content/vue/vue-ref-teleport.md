Um painel com `overflow: hidden` pode recortar um aviso flutuante. Um ancestral com `transform` também pode alterar o posicionamento de elementos fixos. `Teleport` permite renderizar um trecho em outro ponto do DOM mantendo o vínculo com o componente de origem.

## Prepare um destino estável

No HTML de entrada, crie `<div id="avisos"></div>` como irmão do elemento de montagem. No componente, forneça o seletor em `to`.

```vue
<script setup>
import { ref } from 'vue'
const mensagem = ref('')
</script>

<template>
  <button @click="mensagem = 'Incluído na lista'">Guardar</button>
  <Teleport to="#avisos">
    <p role="status">{{ mensagem }}</p>
  </Teleport>
</template>
```

Inspecione o parágrafo antes e depois do clique. Ele fica no destino físico e continua lendo a ref do componente original. Props, eventos de componentes e injeções seguem a árvore lógica. Seletores CSS dependentes de ancestrais e propagação nativa de eventos seguem a posição no documento.

## Verifique se o destino já existe

O destino precisa estar disponível quando o Teleport o procura. Desde o Vue 3.5, [defer](https://vuejs.org/guide/built-ins/teleport.html#deferred-teleport) permite encontrá-lo mais adiante no mesmo ciclo de montagem. Uma resposta de rede que chega segundos depois exige outra estratégia.

`:disabled="compacto"` permite mostrar o trecho no local original em telas pequenas. Vários Teleports podem compartilhar o destino e anexar conteúdo na ordem de montagem. Se usar o recurso para um diálogo, implemente também foco, fechamento e nome acessível.
