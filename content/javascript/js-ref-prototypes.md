Toda a biblioteca usa português por padrão. Uma coleção específica prefere espanhol e um livro pode escolher outro idioma. Em vez de copiar os padrões para todos os registros, podemos deixar a busca seguir uma cadeia de objetos.

```js
const biblioteca = {
  idioma: "pt-BR",
  descricao() { return `${this.titulo} (${this.idioma})`; }
};

const colecao = Object.create(biblioteca);
colecao.idioma = "es";
const livro = Object.create(colecao);
livro.titulo = "Rios";
console.log(livro.descricao());

livro.idioma = "fr";
console.log(livro.descricao());
delete livro.idioma;
console.log(livro.descricao());
console.log(Object.getPrototypeOf(livro) === colecao);
```

As três chamadas exibem espanhol, francês e espanhol. O método vem de `biblioteca`, mas `this` é `livro`. Quando o livro recebe uma propriedade própria chamada `idioma`, ela encobre a propriedade da coleção. Removê-la permite que a busca volte a encontrar a opção herdada.

## Como a cadeia termina

O mecanismo procura a chave no próprio objeto e avança para seu prototype até encontrá-la ou chegar a `null`. Um objeto literal comum herda de `Object.prototype`. Um array passa primeiro por `Array.prototype`. Para criar um dicionário sem propriedades herdadas, use `Object.create(null)`.

Em uma função construtora `Livro`, o objeto `Livro.prototype` normalmente se torna o prototype das instâncias feitas com `new Livro()`. A propriedade `prototype` da função e o prototype da própria função representam relações diferentes. Inspecione o vínculo real com `Object.getPrototypeOf`.

## Escolher na criação

Classes e `extends` organizam essas relações com uma sintaxe própria. Para um conjunto pequeno de padrões, `Object.create` é suficiente. Alterar o prototype de objetos já em uso com `Object.setPrototypeOf` pode dificultar a otimização. Evite depender do antigo acessor `__proto__`.

**Teste** apagar também `colecao.idioma`. O livro passa a mostrar `pt-BR`, pois a busca chega até a biblioteca.
