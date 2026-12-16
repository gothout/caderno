O template determina quais expressões serão executadas. Escreva essa estrutura no código revisado da aplicação. Um comentário recebido pelo servidor é um dado. Entregue-o ao componente como uma string e deixe a interpolação apresentar os caracteres como texto.

## Escolha o destino dos dados

```vue
<script setup>
defineProps({
  comentario: { type: String, required: true },
  livroId: { type: Number, required: true }
})
</script>

<template>
  <p>{{ comentario }}</p>
  <a :href="'/livros/' + livroId">Abrir ficha</a>
</template>
```

Passe a frase `Use <strong> para dar ênfase`. Os sinais devem aparecer na página. `v-html` interpretaria a marcação. Quando a aplicação realmente precisa aceitar conteúdo formatado, estabeleça uma política de elementos e atributos permitidos e use uma ferramenta de sanitização apropriada antes de exibir o resultado.

O escape de atributos não decide se um destino de link é aceitável. Prefira formar URLs a partir de identificadores conhecidos ou validar protocolos e destinos no servidor. Restrinja opções de tema a valores controlados em vez de aceitar estilos arbitrários.

## Combine com o servidor

Esconder um botão com `v-if` melhora a experiência, mas cada operação precisa da autorização correspondente no backend. Siga o contrato de sessão e proteção de formulários do Laravel Go. Variáveis incorporadas ao pacote do cliente são visíveis a quem baixa a página.

Em SSR, evite misturar estado de visitantes e use serialização segura para o estado inicial. Revise a [orientação de segurança do Vue](https://vuejs.org/guide/best-practices/security.html#best-practices), em especial quando o documento inicial contiver conteúdo enviado por usuários.
