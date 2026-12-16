A interface inteira mostra durações seguidas pela unidade “min”. Você pode escrever um template literal comum ou criar uma função que formata as partes inseridas segundo uma regra.

## Examinar as partes

```js
function rotulo(partes, ...valores) {
  const formato = new Intl.NumberFormat("pt-BR");
  return partes.reduce((saida, parte, i) => {
    if (i === 0) return parte;
    const valor = valores[i - 1];
    const texto = typeof valor === "number" ? formato.format(valor) : valor;
    return saida + texto + parte;
  }, "");
}

const tema = "CSS";
const total = 1234;
console.log(rotulo`Trilha ${tema} com ${total} minutos`);
console.log(String.raw`aulas\css\cores`);
```

A chamada com a **tag** `rotulo` recebe um array de três trechos fixos e depois os valores `"CSS"` e `1234`. O resultado apresentado em português usa separação de milhar. A tag `String.raw` mantém as barras invertidas nos trechos literais.

## Pontos de sintaxe

- As crases delimitam o texto. Uma quebra de linha inserida entre elas faz parte do valor.
- A sequência `${expressao}` avalia a expressão. Um template comum converte o resultado em texto.
- A tag pode devolver qualquer tipo de valor. O array `partes.raw` contém as versões originais dos trechos fixos.
- Para incluir uma crase literal em um template, coloque uma barra invertida antes dela. O mesmo recurso permite mostrar o cifrão de uma interpolação literalmente.

A interpolação comum não decide se o resultado é HTML, CSS ou texto. Ao mostrar um título informado pelo usuário em um elemento da página, atribua o resultado a `textContent`.

**Experimente** colocar duas expressões lado a lado. O array ainda contém uma parte entre elas, só que vazia. Por isso há sempre um trecho fixo a mais do que o número de expressões.
