Uma importação falhou e a duração ficou como `NaN`. O painel usa um conjunto de valores únicos e uma pesquisa por índice. As duas operações discordam sobre a presença desse valor porque usam regras de igualdade diferentes.

```js
const dados = [NaN, -0, "5"];
console.log(dados.indexOf(NaN));
console.log(dados.includes(NaN));
console.log(new Set(dados).has(NaN));
console.log(Object.is(-0, 0));
console.log(Number.isNaN(dados[0]));
```

A busca por índice devolve `-1`. `includes` e `Set.has` devolvem `true`. `Object.is` distingue os dois zeros. Para detectar um resultado numérico inválido, `Number.isNaN` deixa a intenção explícita.

## Quatro relações

| Par comparado | `==` | `===` | `Object.is` | SameValueZero |
| --- | --- | --- | --- | --- |
| `5` e `"5"` | Sim | Não | Não | Não |
| `null` e `undefined` | Sim | Não | Não | Não |
| `NaN` e `NaN` | Não | Não | Sim | Sim |
| `0` e `-0` | Sim | Sim | Não | Sim |
| Dois objetos novos com os mesmos campos | Não | Não | Não | Não |

A igualdade flexível `==` pode converter os valores. A estrita `===` evita a conversão e é uma escolha previsível para identificadores que já foram normalizados. `Object.is` usa **SameValue**, útil para observar a diferença entre zeros com sinal. Map, Set e `includes` usam **SameValueZero**, que trata os zeros como equivalentes.

**Experimente** procurar `{ id: 5 }` em uma lista que contém outro objeto com o mesmo identificador. `includes` falha porque as referências são diferentes. Para comparar por identificador, use `lista.some(item => item.id === 5)`.
