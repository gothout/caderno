A propriedade global **`undefined`** representa o valor primitivo [`undefined`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Data_structures#undefined_type). Esse é um dos [tipos primitivos](https://developer.mozilla.org/en-US/docs/Glossary/Primitive) do JavaScript.

<a name="try_it"></a>
## Experimente

[Abra a demonstração interativa de `undefined` na MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/undefined?exemplo=interativo#try_it).

```js
function test(t) {
  if (t === undefined) {
    return "Undefined value!";
  }
  return t;
}

let x;

console.log(test(x));
// Expected output: "Undefined value!"
```

<!-- fala: A função test recebe um argumento. Se ele for estritamente igual a undefined, ela devolve uma mensagem dizendo que o valor está indefinido. Caso contrário, devolve o próprio argumento. Como declaramos xis sem atribuir um valor, a chamada com xis exibe a mensagem de valor indefinido. -->

<a name="value"></a>
## Valor

O valor primitivo [`undefined`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Data_structures#undefined_type).

| Atributo de `undefined` | Valor |
| --- | --- |
| Permite alteração do valor (`writable`) | Não |
| É enumerável (`enumerable`) | Não |
| É configurável (`configurable`) | Não |

<a name="description"></a>
## Descrição

`undefined` é uma propriedade do *objeto global*. Isso significa que é uma variável no escopo global.

Em todos os navegadores que não são legados, `undefined` é uma propriedade que não admite reconfiguração nem escrita. Mesmo nos ambientes em que essas restrições não se aplicam, evite sobrescrevê-la.

Uma variável que ainda não recebeu um valor tem o tipo `undefined`. Uma função devolve `undefined` quando nenhum valor é [devolvido por `return`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/return). Acessar uma propriedade inexistente também devolve `undefined`. O operador [`void`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/void) sempre produz `undefined`.

> [!NOTE]
> Como `undefined` não é uma [palavra reservada](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Lexical_grammar#reserved_words), você pode usá-la como [identificador](https://developer.mozilla.org/en-US/docs/Glossary/Identifier), ou nome de variável, em qualquer escopo que não seja o global. É uma péssima ideia. Isso tornará seu código difícil de manter e depurar.
>
> Evite as duas formas do próximo exemplo.

```js
// DON'T DO THIS

(() => {
  const undefined = "foo";
  console.log(undefined, typeof undefined); // foo string
})();

((undefined) => {
  console.log(undefined, typeof undefined); // foo string
})("foo");
```

<!-- fala: Na primeira função, uma constante local chamada undefined recebe a string foo. Na segunda, um parâmetro de mesmo nome recebe foo na chamada. Nos dois casos, o console mostra foo e informa que o tipo é string. O nome local esconde o significado habitual de undefined, o que torna a leitura confusa. -->

<a name="examples"></a>
## Exemplos

<a name="strict_equality_and_undefined"></a>
### Igualdade estrita e undefined

Você pode usar `undefined` e os operadores de igualdade e desigualdade estritas para verificar se uma variável tem valor. No trecho abaixo, a variável `x` não recebe um valor inicial explícito e a condição do `if` é verdadeira.

```js
let x;
if (x === undefined) {
  // these statements execute
} else {
  // these statements do not execute
}
```

<!-- fala: Declaramos xis com let e, em seguida, comparamos seu valor a undefined usando três sinais de igual. O programa entra no bloco do if e pula o bloco do else. -->

> [!NOTE]
> Use aqui o operador de *igualdade estrita*. Com a *igualdade simples*, o teste `x == undefined` também dá certo quando `x` é `null`. Já a igualdade estrita distingue `null` de `undefined`, pois eles não são equivalentes.
>
> Para mais detalhes, consulte [comparações de igualdade e identidade](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Equality_comparisons_and_sameness).

<a name="typeof_operator_and_undefined"></a>
### O operador typeof e undefined

O operador [`typeof`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/typeof) também permite verificar se uma variável vale `undefined`.

```js
let x;
if (typeof x === "undefined") {
  // these statements execute
}
```

<!-- fala: A variável xis foi declarada sem valor inicial explícito. Ao consultar seu tipo, obtemos a string undefined. Como a comparação é com esse texto entre aspas, o bloco do if é executado. -->

Um motivo para usar [`typeof`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/typeof) é que ele não lança erro se a variável não existir no escopo atual.

```js
// x has not been declared before
// evaluates to true without errors
if (typeof x === "undefined") {
  // these statements execute
}

// Throws a ReferenceError
if (x === undefined) {
}
```

<!-- fala: Agora xis nem chegou a ser declarada. O teste com typeof ainda devolve a string undefined e a condição é verdadeira. Já a tentativa de comparar o próprio xis com undefined exige ler uma variável inexistente e lança um ReferenceError. -->

Isso também funciona com variáveis declaradas com `var` *depois* da verificação. O *hoisting* faz a declaração ser tratada como se estivesse no início do escopo, com o valor `undefined`.

```js
if (typeof x === "undefined") {
  // these statements execute
}
var x = 1;
```

<!-- fala: A consulta ao tipo de xis aparece antes da linha que declara a variável com var e atribui um a ela. O teste é verdadeiro, porque a declaração já está em vigor naquele escopo, mas a atribuição do número ainda não aconteceu. -->

Em geral, essa técnica só é útil para testar variáveis globais. Em outros escopos, como blocos, funções e módulos, basta examinar o código-fonte para saber se uma variável existe. O escopo global está vinculado ao [objeto global](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/globalThis). Assim, para verificar a existência de uma variável global representada por uma propriedade, você pode testar se a propriedade existe no *objeto global*, por exemplo com o operador [`in`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/in).

```js
if ("x" in window) {
  // These statements execute only if x is defined globally
}
```

<!-- fala: No navegador, a condição pergunta se a chave xis está presente em window. O bloco só é executado se essa propriedade global existir. -->

No entanto, os testes acima não funcionam dessa forma quando a variável é declarada com `let`, `const` ou outra declaração léxica. Usar `typeof` antes da linha de declaração ainda produz um `ReferenceError` por causa da [zona morta temporal (*temporal dead zone*, TDZ)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/let#temporal_dead_zone_tdz).

```js
if (typeof z === "undefined") {
  // Uncaught ReferenceError: Cannot access 'z' before initialization
}
let z = 1;
```

<!-- fala: Este exemplo mostra um erro. A consulta ao tipo de zê acontece antes da linha que o declara com let e atribui um a ele. A variável ainda não foi inicializada e o JavaScript lança um ReferenceError. -->

Além disso, declarações com `let` e `const` não criam propriedades no objeto global. Por isso, também não é possível verificar a existência dessas variáveis com o operador `in`.

```js
let z;
if ("z" in window) {
  // false, even if z is declared globally with let or const
}
```

<!-- fala: Mesmo declarando zê com let no escopo global, o teste da chave zê em window dá falso. A declaração não criou uma propriedade na janela. -->

Se quiser compartilhar variáveis globais entre scripts diferentes, é mais aconselhável usar `var` ou associá-las explicitamente ao objeto global.

```js
window.myGlobalVar = "foo";
```

<!-- fala: Atribuímos a string foo diretamente a uma propriedade da janela chamada myGlobalVar. Outros scripts que usam o mesmo objeto global podem acessar essa propriedade. -->

<a name="void_operator_and_undefined"></a>
### O operador void e undefined

O operador [`void`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/void) também pode produzir o valor `undefined`. Esse uso aparece muito em código minificado porque `void 0` ocupa três bytes a menos e não pode ser sobrescrito. Em geral, evite esse padrão no código que você escreve.

```js
let x;
if (x === void 0) {
  // these statements execute
}

// y has not been declared before
if (y === void 0) {
  // throws Uncaught ReferenceError: y is not defined
}
```

<!-- fala: Primeiro comparamos uma variável xis declarada sem valor explícito ao resultado de void zero. A comparação dá certo e o bloco é executado. Depois tentamos a mesma verificação com ípsilon, que não foi declarada. A leitura de ípsilon lança um ReferenceError, mesmo com void zero do outro lado da comparação. -->

<a name="specifications"></a>
## Especificações

| Especificação | Propriedade do objeto global |
| --- | --- |
| ECMAScript® Language Specification | [`undefined`](https://tc39.es/ecma262/multipage/global-object.html#sec-undefined) |

<a name="browser_compatibility"></a>
## Compatibilidade com navegadores

A tabela indica a primeira versão com suporte completo em cada ambiente. Os dados vêm do [MDN Browser Compat Data 8.1.13](https://github.com/mdn/browser-compat-data/blob/v8.1.13/javascript/builtins/globals.json).

| Ambiente | Suporte a `undefined` |
| --- | --- |
| Bun | 1.0.0 |
| Chrome | 1 |
| Chrome para Android | 18 |
| Deno | 1.0 |
| Edge | 12 |
| Firefox | 1 |
| Firefox para Android | 4 |
| Internet Explorer | 5.5 |
| Node.js | 0.10.0 |
| Quest Browser | 5.0 |
| Opera | 3 |
| Opera para Android | 10.1 |
| Safari | 1 |
| Safari no iOS | 1 |
| Samsung Browser | 1.0 |
| WebView para Android | 4.4 |
| WebView no iOS | 1 |

<a name="see_also"></a>
## Veja também

- [Tipos e estruturas de dados do JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Data_structures)
- [`null`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/null)
