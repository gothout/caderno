Os objetos [`Proxy`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Proxy) e [`Reflect`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Reflect) permitem interceptar operações fundamentais da linguagem e personalizar seu comportamento. Isso inclui buscar, atribuir e enumerar propriedades, chamar funções e muito mais. Com esses dois objetos, você pode programar no nível das próprias operações do JavaScript, técnica conhecida como metaprogramação.

<a name="proxies"></a>
## Proxies

Objetos [`Proxy`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Proxy) permitem interceptar certas operações e implementar comportamentos personalizados.

Veja, por exemplo, a leitura de uma propriedade de um objeto.

```js
const handler = {
  get(target, name) {
    return name in target ? target[name] : 42;
  },
};

const p = new Proxy({}, handler);
p.a = 1;
console.log(p.a, p.b); // 1, 42
```

<!-- fala: O handler define como ler uma propriedade. Se o nome existir no objeto de destino, a leitura devolve o valor que estiver lá. Se não existir, devolve quarenta e dois. Criamos um proxy sobre um objeto vazio e atribuímos um à propriedade a. Ao consultar a e bê, o console mostra um e quarenta e dois. -->

O objeto `Proxy` recebe um `target`, aqui um objeto vazio, e um objeto `handler`, no qual implementamos uma *trap* chamada `get`. Nesse caso, quando tentamos ler uma propriedade inexistente por meio do proxy, recebemos o número `42` em vez de `undefined`.

Veja outros exemplos na página de referência de [`Proxy`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Proxy).

<a name="terminology"></a>
### Terminologia

Os termos a seguir aparecem nas explicações sobre o funcionamento de proxies.

- [`handler`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Proxy/Proxy) é o objeto que reúne as traps.
- **Traps** são os métodos que controlam o acesso às propriedades. O conceito é análogo ao de *traps* em sistemas operacionais.
- **Target** é o objeto que o proxy virtualiza. Geralmente serve como o local onde o proxy armazena os dados. É em relação ao target que se verificam as invariantes, ou seja, as regras que devem permanecer intactas, ligadas à impossibilidade de estender o objeto ou de reconfigurar certas propriedades.
- [Invariantes](https://developer.mozilla.org/en-US/docs/Glossary/Invariant) são as regras de comportamento que continuam valendo mesmo quando se implementam operações personalizadas. Violar as invariantes de um handler faz com que o JavaScript lance um [`TypeError`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/TypeError).

<a name="handlers_and_traps"></a>
## Handlers e traps

A tabela reúne as traps disponíveis para objetos `Proxy`. Para explicações detalhadas e exemplos, consulte as [páginas de referência](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Proxy/Proxy).

| Handler e trap | Operações interceptadas |
| --- | --- |
| [`handler.getPrototypeOf()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Proxy/Proxy/getPrototypeOf) | [`Object.getPrototypeOf()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/getPrototypeOf), [`Reflect.getPrototypeOf()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Reflect/getPrototypeOf), [`__proto__`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/proto), [`Object.prototype.isPrototypeOf()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/isPrototypeOf) e [`instanceof`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/instanceof) |
| [`handler.setPrototypeOf()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Proxy/Proxy/setPrototypeOf) | [`Object.setPrototypeOf()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/setPrototypeOf) e [`Reflect.setPrototypeOf()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Reflect/setPrototypeOf) |
| [`handler.isExtensible()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Proxy/Proxy/isExtensible) | [`Object.isExtensible()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/isExtensible) e [`Reflect.isExtensible()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Reflect/isExtensible) |
| [`handler.preventExtensions()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Proxy/Proxy/preventExtensions) | [`Object.preventExtensions()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/preventExtensions) e [`Reflect.preventExtensions()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Reflect/preventExtensions) |
| [`handler.getOwnPropertyDescriptor()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Proxy/Proxy/getOwnPropertyDescriptor) | [`Object.getOwnPropertyDescriptor()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/getOwnPropertyDescriptor) e [`Reflect.getOwnPropertyDescriptor()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Reflect/getOwnPropertyDescriptor) |
| [`handler.defineProperty()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Proxy/Proxy/defineProperty) | [`Object.defineProperty()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/defineProperty) e [`Reflect.defineProperty()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Reflect/defineProperty) |
| [`handler.has()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Proxy/Proxy/has) | Consulta de propriedade com `foo in proxy`, consulta de propriedade herdada com `foo in Object.create(proxy)` e [`Reflect.has()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Reflect/has) |
| [`handler.get()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Proxy/Proxy/get) | Leitura de propriedade com `proxy[foo]` ou `proxy.bar`, leitura de propriedade herdada com `Object.create(proxy)[foo]` e [`Reflect.get()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Reflect/get) |
| [`handler.set()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Proxy/Proxy/set) | Atribuição de propriedade com `proxy[foo] = bar` ou `proxy.foo = bar`, atribuição de propriedade herdada com `Object.create(proxy)[foo] = bar` e [`Reflect.set()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Reflect/set) |
| [`handler.deleteProperty()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Proxy/Proxy/deleteProperty) | Exclusão de propriedade com `delete proxy[foo]` ou `delete proxy.foo` e [`Reflect.deleteProperty()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Reflect/deleteProperty) |
| [`handler.ownKeys()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Proxy/Proxy/ownKeys) | [`Object.getOwnPropertyNames()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/getOwnPropertyNames), [`Object.getOwnPropertySymbols()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/getOwnPropertySymbols), [`Object.keys()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/keys) e [`Reflect.ownKeys()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Reflect/ownKeys) |
| [`handler.apply()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Proxy/Proxy/apply) | `proxy(...args)`, [`Function.prototype.apply()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/apply), [`Function.prototype.call()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/call) e [`Reflect.apply()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Reflect/apply) |
| [`handler.construct()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Proxy/Proxy/construct) | `new proxy(...args)` e [`Reflect.construct()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Reflect/construct) |

<a name="revocable_proxy"></a>
## Proxy revogável

O método [`Proxy.revocable()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Proxy/revocable) cria um objeto `Proxy` revogável. Isso significa que você pode revogar o proxy com a função `revoke`, desativando-o.

Depois disso, qualquer operação que passe pelo proxy provoca um [`TypeError`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/TypeError).

```js
const revocable = Proxy.revocable(
  {},
  {
    get(target, name) {
      return `[[${name}]]`;
    },
  },
);
const proxy = revocable.proxy;
console.log(proxy.foo); // "[[foo]]"

revocable.revoke();

console.log(proxy.foo); // TypeError: Cannot perform 'get' on a proxy that has been revoked
proxy.foo = 1; // TypeError: Cannot perform 'set' on a proxy that has been revoked
delete proxy.foo; // TypeError: Cannot perform 'deleteProperty' on a proxy that has been revoked
console.log(typeof proxy); // "object", typeof doesn't trigger any trap
```

<!-- fala: Criamos um proxy revogável cuja leitura devolve o nome da propriedade entre dois pares de colchetes. No começo, conseguimos ler foo. Após a revogação, tente cada uma das linhas seguintes separadamente. Ler, escrever ou excluir foo lança um TypeError correspondente à operação. Consultar o tipo com typeof ainda devolve object, porque essa consulta não aciona nenhuma trap. -->

<a name="reflection"></a>
## Reflexão

[`Reflect`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Reflect) é um objeto nativo com métodos para as operações do JavaScript que podem ser interceptadas. Os métodos correspondem aos de um [handler de proxy](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Proxy/Proxy).

`Reflect` não é um objeto de função.

Com `Reflect`, fica mais fácil encaminhar as operações padrão do handler ao `target`.

Por exemplo, [`Reflect.has()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Reflect/has) disponibiliza o [operador `in`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/in) em forma de função.

```js
Reflect.has(Object, "assign"); // true
```

<!-- fala: Perguntamos se Object tem uma propriedade chamada assign. A resposta é verdadeiro, exatamente como na consulta com o operador in. -->

<a name="a_better_apply_function"></a>
### Uma forma mais prática de usar apply()

Antes de `Reflect`, era comum usar o método [`Function.prototype.apply()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/apply) para chamar uma função com determinado valor de `this` e os argumentos, `arguments`, fornecidos como array ou como [objeto semelhante a um array](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Indexed_collections#working_with_array-like_objects).

```js
Function.prototype.apply.call(Math.floor, undefined, [1.75]);
```

<!-- fala: Para chamar Math floor com o número um vírgula setenta e cinco, o código combina call com o método apply do protótipo de Function. O valor de this é undefined e o argumento fica em um array. -->

Com [`Reflect.apply`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Reflect/apply), o código fica mais curto e fácil de entender.

```js
Reflect.apply(Math.floor, undefined, [1.75]);
// 1

Reflect.apply(String.fromCharCode, undefined, [104, 101, 108, 108, 111]);
// "hello"

Reflect.apply(RegExp.prototype.exec, /ab/, ["confabulation"]).index;
// 4

Reflect.apply("".charAt, "ponies", [3]);
// "i"
```

<!-- fala: O primeiro exemplo arredonda um vírgula setenta e cinco para baixo e obtém um. O segundo transforma cinco códigos de caracteres na palavra hello. O terceiro procura a sequência a bê na palavra confabulation e a encontra no índice quatro. O último chama charAt sobre a palavra ponies e obtém a letra i no índice três. -->

<a name="checking_if_property_definition_has_been_successful"></a>
### Como verificar se uma propriedade foi definida com sucesso

O método [`Object.defineProperty`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/defineProperty) devolve um objeto em caso de sucesso e lança um [`TypeError`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/TypeError) em caso de falha. Para capturar um erro ao definir a propriedade, você usaria um bloco [`try...catch`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/try...catch). Como [`Reflect.defineProperty()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Reflect/defineProperty) devolve um booleano que indica o sucesso da operação, aqui basta usar um bloco [`if...else`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/if...else).

```js
if (Reflect.defineProperty(target, property, attributes)) {
  // success
} else {
  // failure
}
```

<!-- fala: A chamada recebe o objeto de destino, a propriedade e seus atributos. Se a definição funcionar, o programa entra no bloco do if. Se a operação informar que falhou, o programa segue para o else. -->
