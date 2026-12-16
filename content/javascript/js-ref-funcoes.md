Ao estudar dois livros, você quer totalizar os minutos de cada um sem misturar os resultados. Uma função pode criar e devolver outra função. A função devolvida conserva acesso ao escopo em que nasceu.

## Declarar, passar e chamar

Uma **function declaration** como `function criar() {}` já está disponível no início do escopo em que foi declarada. Uma **function expression** pode ser armazenada em uma variável ou entregue como argumento. Nesse caso, é preciso aguardar a atribuição antes de chamar a função pela variável.

O parâmetro é o nome na definição. O argumento é o valor fornecido na chamada. Um valor padrão entra em ação quando o argumento é omitido ou vale `undefined`. O último parâmetro pode reunir argumentos extras em um array com a sintaxe **rest**.

```js
const historia = criarContador();
const ciencia = criarContador(10);

function criarContador(inicio = 0) {
  let total = inicio;
  return (...sessoes) => {
    for (const minutos of sessoes) total += minutos;
    return total;
  };
}

console.log(historia(5, 12));
console.log(ciencia(3));
console.log(historia(2));
```

Os resultados são `17`, `13` e `19`. Cada chamada a `criarContador` cria uma variável `total` distinta. Essa combinação de função e acesso ao ambiente externo é uma **closure**.

Uma **arrow function** usa o `this` e o `arguments` do contexto externo. Funções comuns possuem seu próprio objeto `arguments`, parecido com um array. Prefira rest quando quiser usar métodos de arrays diretamente.

## Chamar a própria função

```js
function contar(itens) {
  if (!Array.isArray(itens)) return 1;
  return itens.reduce((n, item) => n + contar(item), 0);
}

console.log(contar(["Go", ["HTML", ["CSS"]], []]));
```

O caso básico conta um livro. O caso recursivo soma os grupos e devolve `3`. Uma profundidade extrema pode esgotar a pilha de chamadas. Em uma árvore grande, você também pode manter uma lista explícita de grupos pendentes.

Para executar uma expressão de função imediatamente, use uma **IIFE**, como `(() => contar(["Go"]))()`. Os últimos parênteses fazem a chamada.
