A propriedade global **`globalThis`** contém o valor de [`this` no contexto global](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this#global_context), que em geral corresponde ao [objeto global](https://developer.mozilla.org/en-US/docs/Glossary/Global_object).

<a name="try_it"></a>
## Experimente

[Abra a demonstração interativa de `globalThis` na MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/globalThis?exemplo=interativo#try_it).

```js
function canMakeHTTPRequest() {
  return typeof globalThis.XMLHttpRequest === "function";
}

console.log(canMakeHTTPRequest());
// Expected output (in a browser): true
```

<!-- fala: A função consulta XMLHttpRequest por meio de globalThis e verifica se o tipo encontrado é uma função. Num navegador que oferece essa API, o console mostra verdadeiro. A verificação permite saber se o recurso está disponível sem precisar criar uma requisição. -->

<a name="value"></a>
## Valor

O objeto correspondente ao `this` global.

| Atributo de `globalThis` | Valor |
| --- | --- |
| Permite alteração do valor (`writable`) | Sim |
| É enumerável (`enumerable`) | Não |
| É configurável (`configurable`) | Sim |

> [!NOTE]
> A propriedade `globalThis` é configurável e permite escrita. Assim, ao executar código que não é de confiança, quem escreve o programa pode ocultá-la para evitar expor o objeto global.

<a name="description"></a>
## Descrição

Historicamente, cada ambiente JavaScript exigia uma sintaxe diferente para acessar o objeto global. Na web, você pode usar [`window`](https://developer.mozilla.org/en-US/docs/Web/API/Window/window), [`self`](https://developer.mozilla.org/en-US/docs/Web/API/Window/self) ou [`frames`](https://developer.mozilla.org/en-US/docs/Web/API/Window/frames). Em [Web Workers](https://developer.mozilla.org/en-US/docs/Web/API/Worker), dessas opções, só `self` funciona. No Node.js, nenhuma delas funciona e é preciso usar `global`. A palavra-chave `this` poderia ser usada dentro de funções executadas fora do modo estrito. Em módulos e em chamadas simples de funções no modo estrito, porém, `this` vale `undefined`. Também é possível usar `Function('return this')()`, mas ambientes que desabilitam [`eval()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/eval), por exemplo por meio da [CSP](https://developer.mozilla.org/en-US/docs/Glossary/CSP) nos navegadores, impedem o uso de [`Function`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function) dessa forma.

A propriedade `globalThis` oferece uma maneira padronizada de acessar o valor global de `this` e, por consequência, o próprio objeto global em diferentes ambientes. Diferentemente de propriedades semelhantes como `window` e `self`, ela tem funcionamento garantido em contextos com ou sem janela. Assim, você consegue acessar o objeto global de forma consistente sem precisar saber em que ambiente o código está rodando. Para lembrar o nome, pense que, no escopo global de um script, o valor de `this` é `globalThis`.

> [!NOTE]
> Em geral, `globalThis` corresponde ao conceito de objeto global. Ou seja, acrescentar propriedades a `globalThis` cria variáveis globais. É o que acontece nos navegadores e no Node.js. Ainda assim, o ambiente hospedeiro pode fornecer para `globalThis` outro valor, sem relação com o objeto global.

<a name="html_and_the_windowproxy"></a>
### HTML e WindowProxy

Em muitos motores, `globalThis` é uma referência ao objeto global de fato. Nos navegadores, por questões de segurança ligadas a iframes e à interação entre janelas, ele referencia um [WindowProxy](https://developer.mozilla.org/en-US/docs/Glossary/WindowProxy) que envolve o objeto global real, ao qual você não tem acesso direto. Essa diferença raramente interfere no uso cotidiano, mas é importante conhecê-la.

<a name="naming"></a>
### A escolha do nome

Outros nomes populares, como `self` e `global`, saíram da lista de opções porque poderiam quebrar a compatibilidade com código existente. Para mais detalhes, consulte o [documento da proposta que discute a escolha do nome](https://github.com/tc39/proposal-global/blob/master/NAMING.md).

`globalThis` é, literalmente, o valor global de `this`. É o mesmo valor de `this` em uma função fora do modo estrito chamada sem um objeto. Também é o valor de `this` no escopo global de um script.

<a name="examples"></a>
## Exemplos

<a name="search_for_the_global_across_environments"></a>
### Como localizar o objeto global em diferentes ambientes

Em geral, não é preciso indicar o objeto global explicitamente. Suas propriedades já ficam acessíveis como variáveis globais.

```js
console.log(window.Math === Math); // true
```

<!-- fala: No navegador, ao consultar Math pela janela ou usar o nome Math diretamente, encontramos o mesmo objeto. A comparação estrita confirma isso e devolve verdadeiro. -->

Um caso em que precisamos acessar o objeto global explicitamente é quando queremos *escrever* nele, em geral para implementar [polyfills](https://developer.mozilla.org/en-US/docs/Glossary/Polyfill).

Antes de `globalThis`, o único recurso confiável entre plataformas para obter o objeto global de um ambiente era `Function('return this')()`. Porém, esse recurso viola a [CSP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP) em algumas configurações. Por isso, era comum recorrer a uma definição por etapas, como esta, ligeiramente adaptada do [código-fonte original do core-js](https://github.com/zloirock/core-js/blob/master/packages/core-js/internals/global-this.js).

```js
function check(it) {
  // Math is known to exist as a global in every environment.
  return it && it.Math === Math && it;
}

const globalObject =
  check(typeof window === "object" && window) ||
  check(typeof self === "object" && self) ||
  check(typeof global === "object" && global) ||
  // This returns undefined when running in strict mode
  (function () {
    return this;
  })() ||
  Function("return this")();
```

<!-- fala: A função de verificação aproveita o fato de que Math existe globalmente em todos os ambientes. Ela aceita um candidato se ele existir e se a propriedade Math dele for o mesmo objeto global Math. O código testa window, self e global nessa ordem. Se nenhum servir, tenta obter this por uma função chamada sem objeto, o que resulta em undefined no modo estrito. O último recurso é criar e executar uma função que devolva this. -->

Depois de obter o objeto global, podemos definir novas propriedades globais nele. Por exemplo, podemos acrescentar uma implementação de [`Intl`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl).

```js
if (typeof globalObject.Intl === "undefined") {
  // No Intl in this environment; define our own on the global scope
  Object.defineProperty(globalObject, "Intl", {
    value: {
      // Our Intl implementation
    },
    enumerable: false,
    configurable: true,
    writable: true,
  });
}
```

<!-- fala: A primeira verificação procura Intl no objeto global encontrado. Se o recurso estiver ausente, o código usa Object defineProperty para instalar uma implementação própria. A propriedade não aparece na enumeração, mas pode ser reconfigurada e aceita escrita. -->

Com `globalThis` disponível, podemos dispensar toda aquela busca adicional pelo objeto global em cada ambiente.

```js
if (typeof globalThis.Intl === "undefined") {
  Object.defineProperty(globalThis, "Intl", {
    value: {
      // Our Intl implementation
    },
    enumerable: false,
    configurable: true,
    writable: true,
  });
}
```

<!-- fala: O segundo exemplo faz a mesma verificação e define a mesma propriedade, com os mesmos atributos. A diferença é que agora podemos consultar e modificar globalThis diretamente, sem a função que testava os candidatos. -->

<a name="specifications"></a>
## Especificações

| Especificação | Propriedade do objeto global |
| --- | --- |
| ECMAScript® Language Specification | [`globalThis`](https://tc39.es/ecma262/multipage/global-object.html#sec-globalthis) |

<a name="browser_compatibility"></a>
## Compatibilidade com navegadores

A tabela indica a primeira versão com suporte completo em cada ambiente. Os dados vêm do [MDN Browser Compat Data 8.1.13](https://github.com/mdn/browser-compat-data/blob/v8.1.13/javascript/builtins/globals.json).

| Ambiente | Suporte a `globalThis` |
| --- | --- |
| Bun | 1.0.0 |
| Chrome | 71 |
| Chrome para Android | 71 |
| Deno | 1.0 |
| Edge | 79 |
| Firefox | 65 |
| Firefox para Android | 65 |
| Internet Explorer | Sem suporte |
| Node.js | 12.0.0 |
| Quest Browser | 6.0 |
| Opera | 58 |
| Opera para Android | 50 |
| Safari | 12.1 |
| Safari no iOS | 12.2 |
| Samsung Browser | 10.0 |
| WebView para Android | 71 |
| WebView no iOS | 12.2 |

<a name="see_also"></a>
## Veja também

- [Polyfill de `globalThis` no `core-js`](https://core-js.io/docs/features/ecmascript/global-this)
- [Polyfill de `globalThis` do es-shims](https://www.npmjs.com/package/globalthis)
- [`this`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this)
