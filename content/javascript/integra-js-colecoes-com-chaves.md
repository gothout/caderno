Neste capítulo, vamos conhecer coleções de dados organizadas por chave. Os objetos `Map` e `Set` permitem percorrer os elementos na ordem em que foram inseridos.

<a name="maps"></a>
## Maps

<a name="map_object"></a>
### O objeto Map

Um objeto [`Map`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map) associa chaves a valores e permite percorrer seus elementos na ordem de inserção.

O código a seguir mostra algumas operações básicas com um `Map`. Para ver mais exemplos e a API completa, consulte a [referência de `Map`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map). Com um laço [`for...of`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for...of), você recebe a cada iteração um array no formato `[chave, valor]`.

```js
const sayings = new Map();
sayings.set("dog", "woof");
sayings.set("cat", "meow");
sayings.set("elephant", "toot");
sayings.size; // 3
sayings.get("dog"); // woof
sayings.get("fox"); // undefined
sayings.has("bird"); // false
sayings.delete("dog");
sayings.has("dog"); // false

for (const [key, value] of sayings) {
  console.log(`${key} goes ${value}`);
}
// "cat goes meow"
// "elephant goes toot"

sayings.clear();
sayings.size; // 0
```

<!-- fala: Imagine um mapa que associa cada bicho ao som que faz. O método set registra dog com woof, cat com meow e elephant com toot. O tamanho é três. Ao buscar dog com get, encontramos woof. Para fox, o resultado é undefined. A pergunta se bird está no mapa retorna falso. Depois que apagamos dog, ele também deixa de aparecer. No laço, separamos a chave do valor. Primeiro aparece cat goes meow. Em seguida, elephant goes toot. O método clear limpa o mapa e o tamanho cai para zero. -->

<a name="object_and_map_compared"></a>
### Comparação entre Object e Map

Em JavaScript, tradicionalmente se usam [objetos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object) para associar strings a valores. Com um objeto, você consegue atribuir um valor a uma chave, recuperar o valor, apagar a chave e verificar se há algo armazenado nela. Os objetos `Map` têm algumas vantagens para fazer esse mapeamento.

- As chaves de um `Object` só podem ser [strings](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String) ou [symbols](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol). Em um `Map`, qualquer valor serve como chave.

- Em um `Map`, basta consultar `size` para saber o tamanho da coleção. Em um `Object`, você precisa acompanhar essa quantidade por conta própria.

- Você percorre os elementos de um mapa na ordem em que entraram.

- Um `Object` tem um protótipo, que faz com que algumas chaves já existam por padrão. Você pode contornar isso com `map = Object.create(null)`.

Estas três orientações podem ajudar na escolha entre `Map` e `Object`.

- Prefira mapas quando as chaves só forem conhecidas durante a execução, principalmente quando vierem de uma entrada externa.

- Mapas aceitam chaves e valores de qualquer tipo. Você pode usar uma chave mesmo quando ela não puder ser serializada como string ou symbol.

- Use objetos quando souber de antemão a estrutura dos dados e todas as chaves puderem ser expressas como strings.

<a name="weakmap_object"></a>
### O objeto WeakMap

Um [`WeakMap`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakMap) é uma coleção de pares de chaves e valores. As chaves precisam ser objetos ou [symbols não registrados](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol#shared_symbols_in_the_global_symbol_registry). Os valores podem ser de qualquer [tipo do JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Data_structures). A coleção não cria referências fortes para as chaves. Isso significa que usar um objeto como chave em um `WeakMap` não impede que o garbage collector recolha esse objeto. Quando uma chave é recolhida, os valores associados a ela em qualquer `WeakMap` também podem ser recolhidos, desde que não existam referências fortes a eles em outro lugar. O único tipo primitivo que pode servir de chave em um `WeakMap` é symbol. Mais precisamente, só podem ser usados [symbols não registrados](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol#shared_symbols_in_the_global_symbol_registry), pois eles têm identidade única e não podem ser recriados.

A API de `WeakMap` é essencialmente a mesma de `Map`. Uma diferença é que `WeakMap` não permite observar quais chaves ainda estão vivas. É por isso que não há enumeração. Nenhum método fornece a lista de chaves do `WeakMap`. Se essa lista existisse, o conteúdo dependeria do momento em que a coleta de lixo ocorresse, o que tornaria o resultado não determinístico.

Para conhecer melhor essa decisão e ver exemplos de código, consulte a seção “Why WeakMap?” na [referência de `WeakMap`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakMap).

Uma aplicação de `WeakMap` é armazenar dados privados de um objeto ou esconder detalhes de implementação. No exemplo a seguir, os dados e métodos privados pertencem à parte interna do objeto e ficam em `privates`, um `WeakMap`. Tudo o que é exposto na instância e no protótipo é público. O restante fica fora do alcance do código externo porque o módulo não exporta `privates`.

```js
const privates = new WeakMap();

export default function Public() {
  const me = {
    // Private data goes here
  };
  privates.set(this, me);
}

Public.prototype.method = function () {
  const me = privates.get(this);
  // Do stuff with private data in `me`
  // …
};
```

<!-- fala: O módulo cria um WeakMap chamado privates. Quando o construtor Public é chamado, ele monta o objeto me com os dados privados e usa a própria instância como chave para guardá-lo. O método no protótipo recupera os dados passando a mesma instância a get. O módulo exporta o construtor. A variável que dá acesso ao WeakMap continua dentro dele. -->

> **Observação.** Hoje também dá para implementar esse caso de uso com [classes e campos privados](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Private_elements).

<a name="sets"></a>
## Sets

<a name="set_object"></a>
### O objeto Set

Objetos [`Set`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set) são coleções de valores únicos. Você pode percorrê-los na ordem de inserção. Um mesmo valor só aparece uma vez em um `Set`. É isso que garante a unicidade dos valores na coleção.

O trecho abaixo mostra algumas operações básicas com um `Set`. Para ver outros exemplos e a API completa, consulte a [referência de `Set`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set).

```js
const mySet = new Set();
mySet.add(1);
mySet.add("some text");
mySet.add("foo");

mySet.has(1); // true
mySet.delete("foo");
mySet.size; // 2

for (const item of mySet) {
  console.log(item);
}
// 1
// "some text"
```

<!-- fala: O programa cria um conjunto vazio. Com add, inclui o número um e os textos some text e foo. A consulta has confirma que o número um está presente. Depois que o método delete remove foo, o tamanho é dois. O laço mostra o número um e depois o texto some text, na ordem em que entraram. -->

<a name="converting_between_array_and_set"></a>
### Conversão entre Array e Set

Para criar um [`Array`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array) a partir de um `Set`, use [`Array.from`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/from) ou a [sintaxe de spread](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Spread_syntax). Para a conversão no sentido inverso, o construtor de `Set` aceita um `Array`.

> **Atenção.** Objetos `Set` guardam *valores únicos*. Quando você converte um array, as repetições desaparecem.

```js
Array.from(mySet);
[...mySet2];

mySet2 = new Set([1, 2, 3, 4]);
```

<!-- fala: Array ponto from recebe o conjunto e cria um array. Outra forma é abrir colchetes e espalhar o conjunto com três pontos. No sentido contrário, passe ao construtor de Set o array com os números um, dois, três e quatro. Repare que o segundo conjunto precisa existir antes do exemplo que usa os três pontos. Você pode testar os trechos separadamente. -->

<a name="array_and_set_compared"></a>
### Comparação entre Array e Set

Em muitas situações, os programadores JavaScript tradicionalmente guardam um conjunto de elementos em arrays. Um objeto `Set` oferece algumas vantagens.

- Remover um elemento de um array pelo valor, como em `arr.splice(arr.indexOf(val), 1)`, é uma operação bem lenta.

- Em um `Set` você remove o elemento informando o valor. Num array, para usar `splice` teria de descobrir o índice do elemento.

- O método `indexOf` de um array não encontra o valor [`NaN`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/NaN).

- Um `Set` só armazena valores únicos. Você não precisa controlar as duplicatas por conta própria.

<a name="weakset_object"></a>
### O objeto WeakSet

Objetos [`WeakSet`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakSet) são coleções de valores que podem ser recolhidos pelo garbage collector. Isso inclui objetos e [symbols não registrados](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol#shared_symbols_in_the_global_symbol_registry). Cada valor só pode ocorrer uma vez. Ele é único dentro do `WeakSet`.

As principais diferenças em relação a [`Set`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set) são as seguintes.

- Um `WeakSet` só aceita **objetos ou symbols não registrados**. Um `Set` aceita valores de qualquer tipo.

- O termo *weak* se refere às referências fracas que o conjunto mantém para os objetos. Se não houver outra referência a um objeto guardado no `WeakSet`, a coleta de lixo poderá removê-lo. Por isso, também não há como obter uma lista dos objetos presentes na coleção em um dado momento.

- Não é possível enumerar os elementos de um `WeakSet`.

As situações em que um `WeakSet` é útil são mais restritas. Como ele não prende esses objetos na memória, você pode, por exemplo, usar elementos do DOM como chaves e marcá-los para acompanhamento sem causar vazamento de memória por mantê-los no conjunto.

<a name="key_and_value_equality_of_map_and_set"></a>
## Igualdade de chaves em Map e de valores em Set

Tanto a comparação de chaves em `Map` quanto a comparação de valores em `Set` seguem o [algoritmo SameValueZero](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Equality_comparisons_and_sameness#same-value-zero_equality).

- A igualdade funciona como a comparação de identidade com `===`, com a exceção indicada a seguir.

- `-0` e `+0` são considerados iguais.

- [`NaN`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/NaN) é considerado igual a si mesmo, ao contrário do que ocorre com `===`.

[Capítulo anterior](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Indexed_collections) · [Próximo capítulo](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Working_with_objects)
