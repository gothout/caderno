Cada ficha da biblioteca contém o título e a quantidade de páginas lidas. O cálculo da porcentagem é o mesmo para todas. Podemos guardar a regra em um objeto compartilhado e os números em cada ficha.

## Montar a ficha

```js
const modelo = {
  get progresso() {
    return Math.round(100 * this.lidas / this.total);
  },
  set pagina(n) {
    if (!Number.isInteger(n) || n < 0 || n > this.total) {
      throw new RangeError("Página inválida");
    }
    this.lidas = n;
  },
  resumo() {
    return `${this.titulo} · ${this.progresso}%`;
  }
};

const livro = Object.create(modelo);
Object.assign(livro, { titulo: "Rios", total: 80, lidas: 0 });
livro.pagina = 20;
const campo = "titulo";
console.log(livro[campo], livro.resumo());
console.log(Object.keys(livro));
```

`Object.create` escolhe o **prototype** de `livro`. Ao chamar `livro.resumo()`, a busca encontra o método em `modelo` e `this` se refere ao livro. O **getter** `progresso` é lido como uma propriedade e calcula 25. O **setter** `pagina` executa a validação durante a escrita.

## Onde fica cada propriedade

A notação com ponto atende nomes conhecidos. A notação com colchetes aceita uma expressão como o valor de `campo`. `Object.keys` enumera as chaves próprias, enumeráveis e do tipo string. Os métodos herdados ficam de fora.

A expressão `delete livro.lidas` removeria o campo próprio se ele fosse configurável. Isso quebraria o cálculo do exemplo. Prefira usar `livro.pagina = 0` para reiniciar a leitura.

## Experimentar outras formas

Um objeto literal como `{ titulo: "Rios" }` já traz seus campos na criação. Uma função construtora chamada com `new` pode inicializá-los em `this`. Uma classe reúne construtor e métodos na mesma declaração.

**Confira** se `Object.create(modelo) === livro`. O resultado é falso. Compartilhar o mesmo prototype não torna dois objetos idênticos.
