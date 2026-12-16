Uma fonte de capítulos precisa entregar dados aos poucos e registrar quando a pessoa sai antes do fim. Para implementar o protocolo diretamente, escreva um método que forneça um cursor independente para cada leitor.

```js
const capitulos = {
  [Symbol.iterator]() {
    let numero = 0;
    return {
      next() {
        if (numero >= 3) return { done: true };
        return { value: ++numero, done: false };
      },
      return() {
        numero = 3;
        console.log("Leitura interrompida");
        return { done: true };
      }
    };
  }
};

for (const n of capitulos) {
  if (n === 2) break;
  console.log(n);
}
console.log([...capitulos]);
```

O primeiro laço imprime 1 e chama `return` ao sair com `break`. A segunda leitura cria outro cursor e produz os três números. Consumir tudo naturalmente não exige uma chamada a `return`.

## Contratos que o consumidor espera

| Parte | Acordo |
| --- | --- |
| `[Symbol.iterator]()` | Devolve um objeto com método `next`. É usado por spread, desestruturação de listas, `for...of` e vários construtores. |
| `next(valor)` | Devolve um objeto com `done` e, quando houver, `value`. Um retorno primitivo viola o protocolo. |
| `return(valor)` | Método opcional para encerrar a iteração antes do fim. Também precisa devolver um objeto. |
| `throw(erro)` | Método opcional para encaminhar uma exceção ao produtor, usado por certos fluxos com `yield*`. |
| `[Symbol.asyncIterator]()` | Fornece um cursor cujos métodos devolvem Promises de resultados. `for await...of` também pode adaptar uma fonte síncrona. |

Se um cursor deve ser percorrido diretamente por `for...of`, acrescente `[Symbol.iterator]() { return this; }` a ele. Uma fonte infinita exige um limite do lado do consumidor. Use `break` ou um helper como `take` antes de converter a sequência em array.
