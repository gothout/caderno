Podemos classificar cada propriedade de um objeto JavaScript por três critérios.

- A propriedade é enumerável ou não enumerável.
- A chave é uma string ou um [símbolo](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol).
- A propriedade pertence ao próprio objeto ou foi herdada pela cadeia de protótipos.

*Propriedades enumeráveis* são aquelas cuja flag interna `enumerable` vale `true`. É o padrão das propriedades criadas por atribuição simples ou por um inicializador de propriedade. As propriedades criadas com [`Object.defineProperty`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/defineProperty) e métodos semelhantes não são enumeráveis por padrão. A maioria das formas de iteração, como os laços [`for...in`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for...in) e [`Object.keys`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/keys), visita apenas as chaves enumeráveis.

Uma propriedade é própria quando pertence diretamente ao objeto. Se ela vem da cadeia de protótipos, é herdada.

Todas as propriedades, enumeráveis ou não, com chaves do tipo string ou symbol, próprias ou herdadas, podem ser acessadas com a [notação de ponto ou de colchetes](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Property_accessors). Nesta seção, vamos nos concentrar nos recursos do JavaScript que permitem visitar as propriedades de um objeto uma a uma.

<a name="querying_object_properties"></a>
## Como consultar propriedades de um objeto

Há quatro formas nativas de consultar uma propriedade de um objeto. Todas aceitam chaves do tipo string e symbol. A tabela mostra quando cada uma devolve `true`.

| Consulta | Enumerável e própria | Enumerável e herdada | Não enumerável e própria | Não enumerável e herdada |
| --- | --- | --- | --- | --- |
| [`propertyIsEnumerable()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/propertyIsEnumerable) | `true ✅` | `false ❌` | `false ❌` | `false ❌` |
| [`hasOwnProperty()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/hasOwnProperty) | `true ✅` | `false ❌` | `true ✅` | `false ❌` |
| [`Object.hasOwn()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/hasOwn) | `true ✅` | `false ❌` | `true ✅` | `false ❌` |
| [`in`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/in) | `true ✅` | `true ✅` | `true ✅` | `true ✅` |

<a name="traversing_object_properties"></a>
## Como percorrer propriedades de um objeto

Há várias maneiras de percorrer um conjunto de propriedades de um objeto em JavaScript. Em alguns casos, o resultado é um array. Em outros, um laço visita uma propriedade por vez. Também há operações que usam as propriedades para criar ou modificar outro objeto. A tabela mostra em que situações uma propriedade pode ser visitada.

Quando um método visita apenas propriedades com chave do tipo string ou apenas as que têm chave do tipo symbol, há uma observação adicional. O sinal ✅ indica que a propriedade desse tipo será visitada. O sinal ❌ indica que ficará de fora.

| Operação | Enumerável e própria | Enumerável e herdada | Não enumerável e própria | Não enumerável e herdada |
| --- | --- | --- | --- | --- |
| [`Object.keys`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/keys), [`Object.values`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/values), [`Object.entries`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/entries) | ✅ (strings) | ❌ | ❌ | ❌ |
| [`Object.getOwnPropertyNames`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/getOwnPropertyNames) | ✅ (strings) | ❌ | ✅ (strings) | ❌ |
| [`Object.getOwnPropertySymbols`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/getOwnPropertySymbols) | ✅ (symbols) | ❌ | ✅ (symbols) | ❌ |
| [`Object.getOwnPropertyDescriptors`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/getOwnPropertyDescriptors) | ✅ | ❌ | ✅ | ❌ |
| [`Reflect.ownKeys`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Reflect/ownKeys) | ✅ | ❌ | ✅ | ❌ |
| [`for...in`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for...in) | ✅ (strings) | ✅ (strings) | ❌ | ❌ |
| [`Object.assign`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/assign) (depois do primeiro parâmetro) | ✅ | ❌ | ❌ | ❌ |
| [Spread de objeto](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Spread_syntax) | ✅ | ❌ | ❌ | ❌ |

<a name="obtaining_properties_by_enumerabilityownership"></a>
## Como obter propriedades por enumerabilidade e origem

Este algoritmo serve para uma demonstração rápida. Dependendo do caso, há formas mais eficientes de resolver o problema.

- Para detectar uma propriedade, use `SimplePropertyRetriever.theGetMethodYouWant(obj).includes(prop)`.
- Para percorrer as propriedades, use `SimplePropertyRetriever.theGetMethodYouWant(obj).forEach((value, prop) => {});` ou outros métodos, como `filter()` e `map()`.

```js
const SimplePropertyRetriever = {
  getOwnEnumProps(obj) {
    return this._getPropertyNames(obj, true, false, this._enumerable);
    // Or could use for...in filtered with Object.hasOwn or just this: return Object.keys(obj);
  },
  getOwnNonEnumProps(obj) {
    return this._getPropertyNames(obj, true, false, this._notEnumerable);
  },
  getOwnProps(obj) {
    return this._getPropertyNames(
      obj,
      true,
      false,
      this._enumerableAndNotEnumerable,
    );
    // Or just use: return Object.getOwnPropertyNames(obj);
  },
  getPrototypeEnumProps(obj) {
    return this._getPropertyNames(obj, false, true, this._enumerable);
  },
  getPrototypeNonEnumProps(obj) {
    return this._getPropertyNames(obj, false, true, this._notEnumerable);
  },
  getPrototypeProps(obj) {
    return this._getPropertyNames(
      obj,
      false,
      true,
      this._enumerableAndNotEnumerable,
    );
  },
  getOwnAndPrototypeEnumProps(obj) {
    return this._getPropertyNames(obj, true, true, this._enumerable);
    // Or could use unfiltered for...in
  },
  getOwnAndPrototypeNonEnumProps(obj) {
    return this._getPropertyNames(obj, true, true, this._notEnumerable);
  },
  getOwnAndPrototypeEnumAndNonEnumProps(obj) {
    return this._getPropertyNames(
      obj,
      true,
      true,
      this._enumerableAndNotEnumerable,
    );
  },
  // Private static property checker callbacks
  _enumerable(obj, prop) {
    return Object.prototype.propertyIsEnumerable.call(obj, prop);
  },
  _notEnumerable(obj, prop) {
    return !Object.prototype.propertyIsEnumerable.call(obj, prop);
  },
  _enumerableAndNotEnumerable(obj, prop) {
    return true;
  },
  // Inspired by http://stackoverflow.com/a/8024294/271577
  _getPropertyNames(obj, iterateSelf, iteratePrototype, shouldInclude) {
    const props = [];
    do {
      if (iterateSelf) {
        Object.getOwnPropertyNames(obj).forEach((prop) => {
          if (props.indexOf(prop) === -1 && shouldInclude(obj, prop)) {
            props.push(prop);
          }
        });
      }
      if (!iteratePrototype) {
        break;
      }
      iterateSelf = true;
      obj = Object.getPrototypeOf(obj);
    } while (obj);
    return props;
  },
};
```

<!-- fala: Pense em duas escolhas. Primeiro, onde buscar os nomes de propriedades. No próprio objeto, nos protótipos ou nos dois. Depois, quais nomes aceitar. Só os enumeráveis, só os não enumeráveis ou todos. O objeto Simple Property Retriever oferece um método para cada uma dessas nove combinações. Todos chamam uma rotina comum, que recebe duas opções booleanas e uma função de teste. A rotina começa com um array vazio. Quando deve examinar o objeto atual, obtém os nomes das propriedades próprias e só acrescenta um nome se ele ainda não estiver no array e passar pelo teste. O teste de enumerabilidade usa o método do protótipo de Object, chamado no objeto que está sendo examinado. Outra versão inverte a resposta e uma terceira aceita tudo. Se a busca inclui a cadeia de protótipos, a rotina avança para o próximo protótipo e repete o processo até chegar a nulo. Por fim, devolve os nomes sem repetição. Para alguns casos comuns, os comentários indicam atalhos como Object keys, Object get own property names e o laço for in. -->

<a name="see_also"></a>
## Veja também

- [`in`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/in)
- [`for...in`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for...in)
- [`Object.prototype.hasOwnProperty()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/hasOwnProperty)
- [`Object.prototype.propertyIsEnumerable()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/propertyIsEnumerable)
- [`Object.getOwnPropertyNames()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/getOwnPropertyNames)
- [`Object.getOwnPropertySymbols()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/getOwnPropertySymbols)
- [`Object.keys()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/keys)
- [`Object.getOwnPropertyDescriptors()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/getOwnPropertyDescriptors)
- [`Object.hasOwn()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/hasOwn)
- [`Reflect.ownKeys()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Reflect/ownKeys)
