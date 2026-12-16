A propriedade global **`Infinity`** é um valor numérico que representa o infinito.

<a name="try_it"></a>
## Experimente

[Abra a demonstração interativa de `Infinity` na MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Infinity?exemplo=interativo#try_it).

```js
const maxNumber = 10 ** 1000; // Max positive number

if (maxNumber === Infinity) {
  console.log("Let's call it Infinity!");
  // Expected output: "Let's call it Infinity!"
}

console.log(1 / maxNumber);
// Expected output: 0
```

<!-- fala: Elevar dez à milésima potência ultrapassa o alcance dos números finitos do tipo Number. Por isso, o valor guardado é igual a Infinity. A condição é verdadeira e o programa exibe uma mensagem dizendo que vamos chamar o resultado de infinito. Ao dividir um por esse valor, o console mostra zero. -->

<a name="value"></a>
## Valor

O mesmo valor numérico de [`Number.POSITIVE_INFINITY`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/POSITIVE_INFINITY).

| Atributo de `Infinity` | Valor |
| --- | --- |
| Permite alteração do valor (`writable`) | Não |
| É enumerável (`enumerable`) | Não |
| É configurável (`configurable`) | Não |

<a name="description"></a>
## Descrição

`Infinity` é uma propriedade do *objeto global*. Em outras palavras, é uma variável no escopo global.

O valor `Infinity`, ou infinito positivo, é maior que qualquer outro número.

Seu comportamento é um pouco diferente do infinito matemático. Para mais detalhes, consulte [`Number.POSITIVE_INFINITY`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/POSITIVE_INFINITY).

<a name="examples"></a>
## Exemplos

<a name="using_infinity"></a>
### Como usar Infinity

```js
console.log(Infinity); /* Infinity */
console.log(Infinity + 1); /* Infinity */
console.log(10 ** 1000); /* Infinity */
console.log(Math.log(0)); /* -Infinity */
console.log(1 / Infinity); /* 0 */
console.log(1 / 0); /* Infinity */
```

<!-- fala: O console começa mostrando infinito positivo. Somar um a ele mantém o infinito, e elevar dez à milésima potência também produz infinito. Já o logaritmo de zero dá infinito negativo. Compare as duas últimas divisões. Um dividido por infinito dá zero. Um dividido por zero dá infinito positivo. -->

<a name="specifications"></a>
## Especificações

| Especificação | Propriedade do objeto global |
| --- | --- |
| ECMAScript® Language Specification | [`Infinity`](https://tc39.es/ecma262/multipage/global-object.html#sec-value-properties-of-the-global-object-infinity) |

<a name="browser_compatibility"></a>
## Compatibilidade com navegadores

A tabela indica a primeira versão com suporte completo em cada ambiente. Os dados vêm do [MDN Browser Compat Data 8.1.13](https://github.com/mdn/browser-compat-data/blob/v8.1.13/javascript/builtins/globals.json).

| Ambiente | Suporte a `Infinity` |
| --- | --- |
| Bun | 1.0.0 |
| Chrome | 1 |
| Chrome para Android | 18 |
| Deno | 1.0 |
| Edge | 12 |
| Firefox | 1 |
| Firefox para Android | 4 |
| Internet Explorer | 4 |
| Node.js | 0.10.0 |
| Quest Browser | 5.0 |
| Opera | 4 |
| Opera para Android | 10.1 |
| Safari | 1 |
| Safari no iOS | 1 |
| Samsung Browser | 1.0 |
| WebView para Android | 4.4 |
| WebView no iOS | 1 |

<a name="see_also"></a>
## Veja também

- [`Number.NEGATIVE_INFINITY`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/NEGATIVE_INFINITY)
- [`Number.POSITIVE_INFINITY`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/POSITIVE_INFINITY)
- [`Number.isFinite`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/isFinite)
