Uma página cria um botão para cada aula. Quando alguém toca no botão, o laço que o criou já terminou. Ainda assim, cada callback precisa se lembrar de qual título mostrar. O segredo está em qual variável o callback consegue acessar.

## Observar o escopo léxico

O **lexical scope** é determinado pela posição da função no código. Ao consultar um nome, ela procura no próprio escopo e depois nos escopos externos que a cercavam na criação. Uma closure mantém acesso a esses vínculos mesmo depois da saída da função externa.

```js
const aulas = ["HTML", "CSS", "Vue"];
const separados = [];
const compartilhados = [];

for (let i = 0; i < aulas.length; i++) {
  separados.push(() => aulas[i]);
}
for (var j = 0; j < aulas.length; j++) {
  compartilhados.push(() => aulas[j]);
}

console.log(separados.map(ler => ler()));
console.log(compartilhados.map(ler => ler()));
```

Na primeira lista, `let` cria um vínculo por iteração. Na segunda, `var` oferece uma única variável ao grupo inteiro. Quando os callbacks rodam, `j` já vale três e o acesso a `aulas[3]` resulta em `undefined` para todos.

## Compartilhar de propósito

```js
function marcador() {
  let pagina = 1;
  return {
    avancar: () => ++pagina,
    consultar: () => pagina
  };
}

const livro = marcador();
livro.avancar();
console.log(livro.consultar(), marcador().consultar());
```

Os dois métodos de `livro` compartilham a mesma variável privada. Uma segunda chamada a `marcador` cria uma variável independente. A saída é `2 1`.

Uma closure retém acesso aos dados de que precisa enquanto houver referências a ela. Ao registrar callbacks de tela, planeje também a remoção dos listeners. Se um método não precisa de estado privado por instância, um método no prototype pode atender a todas.
