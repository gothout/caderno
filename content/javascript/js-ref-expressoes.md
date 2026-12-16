Uma leitora reduziu o volume para zero. Ao abrir a próxima aula, o som voltou. É provável que a aplicação tenha interpretado o zero como ausência de configuração. Dois operadores parecidos dão respostas diferentes para essa situação.

## Acompanhar o valor devolvido

Uma expressão produz um valor. O operador `||` devolve o primeiro operando se ele for verdadeiro em contexto booleano. Caso contrário, avalia o segundo. O operador `??` só recorre ao segundo valor quando o primeiro é `null` ou `undefined`. Já `&&` para no primeiro operando falso ou devolve o segundo.

```js
const usuario = { audio: { volume: 0, velocidade: 1.25 } };
const volume = usuario.audio?.volume ?? 50;
const { velocidade = 1 } = usuario.audio;
const segundos = 600 / velocidade;
const legenda = volume === 0 ? "Sem som" : "Com som";
console.log(usuario.audio?.volume || 50);
console.log(volume, legenda, segundos);
```

A primeira linha mostra `50`. A segunda mostra `0`, `Sem som` e `480`. O acesso opcional `?.` evita consultar uma propriedade de um valor ausente. Já a **destructuring assignment** extrai a velocidade de um objeto existente.

## Combinar operações sem perder a intenção

| Família | Exemplo | Resultado |
| --- | --- | --- |
| Aritmética | `(2 + 3) ** 2` | Os parênteses priorizam a soma. O resultado é 25. |
| Comparação | `3 === "3"` | `false`, porque os tipos diferem. |
| Relação | `"audio" in usuario` | `true`, pois o campo existe. A busca também considera o prototype. |
| Bits | `5 & 1` | `1`, pois o último bit de 5 está ligado. |
| Atribuição | `usuario.audio.volume ??= 50` | Preserva o zero e só grava se faltar um valor. |
| Condição | `volume ? "ativo" : "mudo"` | Só avalia o ramo escolhido. |

Evite encadear várias atribuições numa linha. Para conferir a ordem, extraia cálculos para variáveis com nomes. Ao combinar `??` com `&&` ou `||`, a linguagem exige parênteses explícitos.

**Teste** uma configuração sem `audio`. Proteja também a desestruturação com `const { velocidade = 1 } = usuario.audio ?? {};`. O resultado passa a ser 600 segundos.
