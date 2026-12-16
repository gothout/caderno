Uma aula ainda não iniciada oferece a ação “Começar”. Uma aula aberta pela metade oferece “Continuar”. Ao terminar, o aluno pode querer revisar. Transforme essas decisões em condições que incluam os limites.

## Escolha o primeiro caso válido

```js
const duracao = 20;
const lidos = 12;
let acao;

if (lidos < 0 || lidos > duracao) {
  acao = "Conferir progresso";
} else if (lidos === 0) {
  acao = "Começar";
} else if (lidos === duracao) {
  acao = "Revisar";
} else {
  acao = "Continuar";
}
console.log(acao);
```

Aqui assumimos duração positiva e entradas numéricas finitas. O operador `||` aceita pelo menos uma das condições. A igualdade estrita exige que tipo e valor coincidam. O encadeamento para no primeiro caminho escolhido. Um teste amplo demais no início poderia esconder um caso específico.

## Dê significado ao zero

```js
const salvo = 0;
const atual = salvo ?? 5;
const rotulo = atual === 1 ? "minuto" : "minutos";
console.log(atual, rotulo);
```

O operador `??` usa o valor à direita quando o da esquerda é nulo ou indefinido. Isso preserva o zero. O operador condicional escolhe um dos dois textos conforme a comparação.

### Experimente e confira

Simule os valores de progresso −1, 0, 1, 20 e 21. A sequência deve ser “Conferir progresso”, “Começar”, “Continuar”, “Revisar” e “Conferir progresso”. Em seguida, substitua `??` por `||` no segundo exemplo. O resultado vira 5 porque zero é tratado como falso em uma condição lógica.
