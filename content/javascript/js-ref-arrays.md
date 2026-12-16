O painel mostra três semanas com várias sessões de leitura em cada uma. Um array de arrays representa essa grade. O primeiro índice indica a semana. O segundo identifica a sessão dentro dela.

## Transformar sem alterar as entradas

```js
const semanas = [[15, 12], [], [20, 8, 9]];
const totais = semanas.map(dias => dias.reduce((soma, n) => soma + n, 0));
const ranking = totais.toSorted((a, b) => b - a);
const grupos = Object.groupBy(totais, n => n >= 30 ? "atingiu" : "pendente");

console.log(semanas[2][1]);
console.log(totais, ranking);
console.log(grupos.atingiu);
```

A segunda sessão da terceira semana durou oito minutos. A semana vazia soma zero graças ao valor inicial de `reduce`. O ranking começa com `37`, mas a lista `totais` continua começando com `27`. `toSorted` cria uma cópia ordenada. `sort` alteraria a ordem original. O agrupamento separa as semanas que atingiram a meta.

## Espaços vazios e propriedades

```js
const vagas = new Array(3);
vagas[1] = undefined;
console.log(vagas.length, Object.keys(vagas));
console.log(0 in vagas, 1 in vagas);
console.log(Array.from(vagas, (_, i) => i + 1));
```

O comprimento vale três, embora só o índice 1 tenha propriedade própria. Um **sparse array** contém posições ausentes. Métodos como `map` e `forEach` pulam essas posições. Já `Array.from` consegue preencher todas elas. Para reduzir o array a uma vaga, atribuir `vagas.length = 1` remove as propriedades de índice maior ou igual a um.

Um objeto com `length` e índices numéricos é **array-like**. Converta-o com `Array.from` antes de chamar métodos de array. Para guardar informações como o nome da turma, prefira um objeto com campos `nome` e `semanas`, pois propriedades extras de um array ficam fora de muitas operações.

**Pratique** criando três listas vazias independentes. Use `Array.from({ length: 3 }, () => [])`. Com `Array(3).fill([])`, as três posições apontariam para a mesma lista.
