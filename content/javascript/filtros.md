Você tem vinte minutos livres. Quais aulas cabem nesse intervalo e quanto tempo levaria para estudar todas as opções? Três operações pequenas respondem a perguntas diferentes sobre a mesma lista.

## Escolha uma operação para cada pergunta

```js
const aulas = [
  { titulo: "Links", minutos: 10 },
  { titulo: "Grade", minutos: 20 },
  { titulo: "Eventos", minutos: 25 }
];

const curtas = aulas.filter(aula => aula.minutos <= 20);
const nomes = curtas.map(aula => aula.titulo);
const total = curtas.reduce((soma, aula) => soma + aula.minutos, 0);

console.log(nomes, total);
```

`filter` conserva os itens que passam pelo teste. `map` produz um resultado para cada entrada. `reduce` recebe um acumulador, um item e um valor inicial para a primeira rodada. Começar em zero também permite somar uma lista vazia. O resultado contém “Links” e “Grade”, com duração conjunta de trinta minutos. Cada aula cabe individualmente no intervalo.

## Procure uma entrada ou uma condição

```js
const escolhida = aulas.find(item => item.titulo === "Grade");
const haLongas = aulas.some(item => item.minutos > 20);
const duracoesValidas = aulas.every(item => item.minutos > 0);
console.log(escolhida?.minutos, haLongas, duracoesValidas);
```

A busca `find` para na primeira correspondência. Se não encontrar nada, devolve `undefined`. Os outros dois métodos respondem se pelo menos um item ou todos eles atendem à condição.

### Experimente e confira

Filtre títulos que contenham a letra “e”, ignorando a diferença entre caixa alta e baixa. Use `aulas.filter(a => a.titulo.toLowerCase().includes("e"))`. Confira se “Grade” e “Eventos” aparecem e “Links” fica de fora.
