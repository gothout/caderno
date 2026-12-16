Uma aula tem título, duração e identificador. Um catálogo contém várias aulas em uma ordem. Em JavaScript, um objeto reúne as propriedades de uma aula e um array armazena a sequência.

## Percorra uma coleção

```js
const aulas = [
  { id: "html", titulo: "Estrutura", minutos: 15 },
  { id: "css", titulo: "Grade", minutos: 20 }
];

console.log(aulas.length, aulas[0].titulo);

let total = 0;
for (const aula of aulas) {
  total += aula.minutos;
}
console.log(total);
```

Os índices começam em zero. O laço `for...of` entrega os valores na ordem da coleção. Se você acessa uma posição ausente, recebe `undefined`. O encadeamento opcional, como em `aulas[2]?.titulo`, interrompe esse acesso quando o valor anterior é nulo ou indefinido.

## Atualize sem perder o original

```js
const primeira = aulas[0];
const revisada = { ...primeira, minutos: 18 };
const novas = [revisada, ...aulas.slice(1)];
const { titulo, minutos } = novas[0];
console.log(titulo, minutos, primeira.minutos);
```

A expansão copia as propriedades externas e a última definição de minutos vence. A desestruturação extrai os campos pelos nomes. Objetos aninhados ainda podem ser compartilhados, assim como a segunda aula. `const` protege o vínculo da variável. Uma propriedade do objeto ainda pode mudar.

### Experimente e confira

Acrescente uma aula de 25 minutos preservando o array inicial. Use `const ampliada = [...aulas, { id: "js", titulo: "Funções", minutos: 25 }]`. Repita o laço sobre a nova coleção. O total será 60 e a lista original continuará com dois itens.
