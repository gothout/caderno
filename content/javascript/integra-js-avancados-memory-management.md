Linguagens de baixo nível como C oferecem operações básicas de gerenciamento manual de memória, como [`malloc()`](https://pubs.opengroup.org/onlinepubs/009695399/functions/malloc.html) e [`free()`](https://en.wikipedia.org/wiki/C_dynamic_memory_allocation#Overview_of_functions). O JavaScript aloca memória automaticamente quando os objetos são criados e a libera quando eles deixam de ser usados. Esse processo se chama *garbage collection*, ou coleta de lixo. A automação pode causar confusão e dar a quem programa a falsa impressão de que não precisa se preocupar com o gerenciamento de memória.

<a name="memory_life_cycle"></a>
## Ciclo de vida da memória

Independentemente da linguagem de programação, o ciclo de vida da memória quase sempre é o mesmo.

1. Alocar a memória necessária.
2. Usar a memória alocada para leitura e escrita.
3. Liberar a memória alocada quando ela deixar de ser necessária.

A segunda etapa é explícita em todas as linguagens. A primeira e a última são explícitas nas linguagens de baixo nível e, em geral, implícitas nas de alto nível, como JavaScript.

<a name="allocation_in_javascript"></a>
### Alocação em JavaScript

<a name="value_initialization"></a>
#### Inicialização de valores

Para que você não precise cuidar das alocações, o JavaScript aloca memória automaticamente quando os valores são declarados pela primeira vez.

```js
const n = 123; // allocates memory for a number
const s = "string"; // allocates memory for a string

const o = {
  a: 1,
  b: null,
}; // allocates memory for an object and contained values

// (like object) allocates memory for the array and
// contained values
const a = [1, null, "str2"];

function f(a) {
  return a + 2;
} // allocates a function (which is a callable object)

// function expressions also allocate an object
someElement.addEventListener("click", () => {
  someElement.style.backgroundColor = "blue";
});
```

<!-- fala: As declarações iniciais reservam memória para um número e uma string. O objeto e o array também precisam de espaço para seus valores. A declaração de função cria um objeto que pode ser chamado. O mesmo acontece com a expressão de função que muda a cor de fundo de um elemento para azul quando ele recebe um clique. -->

<a name="allocation_via_function_calls"></a>
#### Alocação por chamadas de função

Algumas chamadas de função resultam na alocação de objetos.

```js
const d = new Date(); // allocates a Date object

const e = document.createElement("div"); // allocates a DOM element
```

<!-- fala: A primeira chamada cria um objeto Date. A segunda pede ao documento que crie uma div, alocando um elemento do DOM. -->

Alguns métodos alocam novos valores ou objetos.

```js
const s = "string";
const s2 = s.substring(0, 3); // s2 is a new string
// Since strings are immutable values,
// JavaScript may decide to not allocate memory,
// but just store the [0, 3] range.

const a = ["yeah yeah", "no no"];
const a2 = ["generation", "no no"];
const a3 = a.concat(a2);
// new array with 4 elements being
// the concatenation of a and a2 elements.
```

<!-- fala: O método substring extrai os três primeiros caracteres de uma string. Como strings são imutáveis, o motor pode guardar só o intervalo que vai do índice zero até antes do três, sem alocar uma cópia do texto. Já o método concat junta dois arrays de dois elementos em um novo array de quatro elementos. -->

<a name="using_values"></a>
### Uso dos valores

Usar valores significa, basicamente, ler e escrever na memória alocada. Isso acontece quando você lê ou altera o valor de uma variável ou propriedade de objeto e até quando passa um argumento para uma função.

<a name="release_when_the_memory_is_not_needed_anymore"></a>
### Liberação da memória quando ela deixa de ser necessária

É nessa etapa que ocorre a maioria dos problemas de gerenciamento de memória. A parte mais difícil é determinar quando a memória alocada já não é necessária.

Em linguagens de baixo nível, cabe a quem programa identificar manualmente em que ponto do programa a memória alocada deixa de ser necessária e liberá-la.

Algumas linguagens de alto nível, como o JavaScript, usam uma forma de gerenciamento automático conhecida como [coleta de lixo (*garbage collection*, GC)](<https://en.wikipedia.org/wiki/Garbage_collection_(computer_science)>). O coletor acompanha a alocação de memória, identifica quando um bloco alocado deixa de ser necessário e recupera esse espaço. O processo automático é uma aproximação, pois o problema geral de determinar se determinado trecho de memória ainda será necessário é [indecidível](https://en.wikipedia.org/wiki/Decidability_%28logic%29).

<a name="garbage_collection"></a>
## Coleta de lixo

Como vimos, o problema geral de descobrir automaticamente se um trecho de memória “já não é necessário” é indecidível. Por isso, os coletores resolvem uma versão mais restrita do problema. Esta seção explica os conceitos necessários para entender os principais algoritmos de coleta de lixo e as limitações de cada um.

<a name="references"></a>
### Referências

O principal conceito em que se apoiam os algoritmos de coleta de lixo é o de *referência*. No contexto do gerenciamento de memória, dizemos que um objeto referencia outro se o primeiro tem acesso ao segundo, seja de forma implícita ou explícita. Por exemplo, um objeto JavaScript tem uma referência implícita a seu [protótipo](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Inheritance_and_the_prototype_chain) e referências explícitas aos valores de suas propriedades.

Nesse contexto, a noção de “objeto” é mais ampla que a de um objeto JavaScript comum. Ela inclui os escopos de funções e o escopo léxico global.

<a name="reference-counting_garbage_collection"></a>
### Coleta de lixo por contagem de referências

> [!NOTE]
> Nenhum motor JavaScript moderno usa mais a contagem de referências como algoritmo de coleta de lixo.

Esse é o algoritmo mais simples de coleta de lixo. Ele reduz a questão de saber se um objeto ainda é necessário à de saber se algum outro objeto ainda o referencia. Quando não há nenhuma referência apontando para ele, o objeto é considerado “lixo” e pode ser coletado.

Veja um exemplo.

```js
let x = {
  a: {
    b: 2,
  },
};
// 2 objects are created. One is referenced by the other as one of its properties.
// The other is referenced by virtue of being assigned to the 'x' variable.
// Obviously, none can be garbage-collected.

let y = x;
// The 'y' variable is the second thing that has a reference to the object.

x = 1;
// Now, the object that was originally in 'x' has a unique reference
// embodied by the 'y' variable.

let z = y.a;
// Reference to 'a' property of the object.
// This object now has 2 references: one as a property,
// the other as the 'z' variable.

y = "mozilla";
// The object that was originally in 'x' has now zero
// references to it. It can be garbage-collected.
// However its 'a' property is still referenced by
// the 'z' variable, so it cannot be freed.

z = null;
// The 'a' property of the object originally in x
// has zero references to it. It can be garbage collected.
```

<!-- fala: Criamos dois objetos. A variável xis referencia o externo, que tem uma propriedade a apontando para o interno. Atribuir xis a ípsilon cria uma segunda referência ao objeto externo. Quando xis recebe um, só ípsilon continua apontando para ele. Em seguida, zê recebe a referência ao objeto interno. Agora esse objeto tem duas referências. Quando ípsilon recebe o texto Mozilla, o objeto externo fica sem referências e pode ser coletado. O interno ainda é acessível por zê. Só quando zê recebe nulo é que a última referência ao objeto interno desaparece. -->

O algoritmo tem uma limitação diante de referências circulares. No próximo exemplo, dois objetos têm propriedades que apontam um para o outro, formando um ciclo. Ao fim da chamada da função, eles saem de escopo. Já não são necessários e a memória alocada deveria ser recuperada. O algoritmo de contagem de referências, porém, não os considera disponíveis para coleta. Como cada objeto ainda tem pelo menos uma referência apontando para ele, nenhum dos dois é marcado para coleta. Referências circulares são uma causa comum de vazamentos de memória em sistemas que usam essa estratégia.

```js
function f() {
  const x = {};
  const y = {};
  x.a = y; // x references y
  y.a = x; // y references x

  return "azerty";
}

f();
```

<!-- fala: Dentro da função, criamos dois objetos vazios. A propriedade a de xis aponta para ípsilon e a propriedade a de ípsilon aponta de volta para xis. A função devolve apenas uma string. Quando termina, o programa não tem mais como chegar aos objetos, mas cada um ainda mantém uma referência ao outro. -->

<a name="mark-and-sweep_algorithm"></a>
### Algoritmo mark-and-sweep

Esse algoritmo reduz a ideia de que “um objeto já não é necessário” à de que “um objeto está inacessível”.

O algoritmo parte de um conjunto conhecido de objetos chamados de *raízes*. Em JavaScript, o objeto global funciona como raiz. Periodicamente, o coletor parte dessas raízes, encontra todos os objetos referenciados por elas, depois todos os objetos referenciados por esses objetos e assim por diante. Dessa forma, partindo das raízes, ele encontra todos os objetos *alcançáveis* e recolhe os que ficaram inacessíveis.

O algoritmo melhora a abordagem anterior porque um objeto sem referências é, de fato, inacessível. O inverso não é necessariamente verdadeiro, como vimos no caso das referências circulares.

Hoje, todos os motores modernos incluem um coletor do tipo *mark-and-sweep*, ou marcação e varredura. Os avanços dos últimos anos na coleta de lixo do JavaScript, como coleta geracional, incremental, concorrente e paralela, aperfeiçoaram a implementação do algoritmo. O algoritmo fundamental e a forma de definir quando “um objeto já não é necessário” continuam os mesmos.

O benefício imediato é que os ciclos deixam de ser um problema por si só. No exemplo anterior, depois que a função retorna, nenhum recurso alcançável a partir do objeto global referencia os dois objetos. Por isso, o coletor identifica que estão inacessíveis e recupera a memória alocada.

Ainda assim, não podemos controlar a coleta manualmente. Há situações em que seria conveniente decidir quando liberar a memória e qual espaço liberar. Para permitir a liberação da memória de um objeto, é preciso torná-lo explicitamente inacessível. Também não é possível disparar a coleta de lixo por código no JavaScript padrão. É provável que essa opção nunca faça parte do núcleo da linguagem, embora alguns motores exponham APIs mediante flags opcionais.

<a name="configuring_an_engines_memory_model"></a>
## Como configurar o modelo de memória de um motor

Motores JavaScript costumam oferecer flags que dão acesso ao modelo de memória. O Node.js, por exemplo, fornece opções e ferramentas adicionais para acessar os mecanismos internos do V8 e configurar ou investigar problemas de memória. Essas configurações podem estar indisponíveis nos navegadores e, mais ainda, nas próprias páginas web, por exemplo via cabeçalhos HTTP.

É possível aumentar o limite de memória disponível no *heap* com uma flag.

```bash
node --max-old-space-size=6000 index.js
```

<!-- fala: O comando executa o arquivo index ponto jê ésse com o Node e ajusta para seis mil mebibytes o limite da área do heap reservada à geração antiga de objetos, por meio da opção max old space size. -->

Também podemos expor o coletor para investigar problemas de memória usando uma flag e o [depurador do Chrome](https://nodejs.org/learn/getting-started/debugging).

```bash
node --expose-gc --inspect index.js
```

<!-- fala: Nesta execução do mesmo arquivo, a opção expose g c disponibiliza o coletor para depuração e a opção inspect ativa o inspetor do Node, que pode ser acessado pelas ferramentas do Chrome. -->

<a name="data_structures_aiding_memory_management"></a>
## Estruturas de dados que ajudam a gerenciar a memória

Embora o JavaScript não exponha diretamente a API do coletor de lixo, a linguagem oferece várias estruturas de dados que permitem observar a coleta indiretamente e administrar o uso de memória.

<a name="weakmaps_and_weaksets"></a>
### WeakMap e WeakSet

As APIs de [`WeakMap`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakMap) e [`WeakSet`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakSet) são muito parecidas com as de suas versões sem referências fracas, [`Map`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map) e [`Set`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set). Com `WeakMap`, você mantém uma coleção de pares de chave e valor. Com `WeakSet`, mantém uma coleção de valores únicos. Ambas oferecem bom desempenho para inserção, exclusão e consulta.

Os nomes `WeakMap` e `WeakSet` vêm do conceito de valores mantidos por uma *referência fraca*. Se `y` mantém uma referência fraca a `x`, você pode acessar o valor de `x` por meio de `y`, mas o algoritmo de marcação e varredura não considera `x` alcançável se nada mais mantiver uma *referência forte* a ele. A maioria das estruturas de dados, com exceção das que discutimos aqui, mantém referências fortes aos objetos recebidos para que você possa recuperá-los a qualquer momento. As chaves de `WeakMap` e `WeakSet` podem ser coletadas quando nada mais no programa faz referência a elas. No caso de `WeakMap`, os valores correspondentes também podem ficar disponíveis para coleta. Duas características garantem esse comportamento.

- As chaves de `WeakMap` e os elementos de `WeakSet` só podem ser objetos ou símbolos adequados para esse uso. Objetos têm uma identidade própria e podem ser coletados. Em geral, valores primitivos podem ser recriados livremente (`1 === 1`, mas `{} !== {}`), o que os manteria na coleção para sempre. [Símbolos registrados](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol#shared_symbols_in_the_global_symbol_registry), como `Symbol.for("key")`, também podem ser recriados e, por isso, não podem ser coletados. Já símbolos criados com `Symbol("key")` podem ser coletados. Os [*well-known symbols*](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol#well-known_symbols), como `Symbol.iterator`, fazem parte de um conjunto fixo e conservam uma identidade única enquanto o programa roda, de modo semelhante a objetos intrínsecos como `Array.prototype`. Por isso, também são aceitos como chaves.
- `WeakMap` e `WeakSet` não são iteráveis. Assim, você não consegue usar `Array.from(map.keys()).length` para observar quais objetos permanecem vivos nem obter uma chave arbitrária que, de outra forma, estaria disponível para coleta. A coleta de lixo deve ser o mais invisível possível.

Explicações comuns sobre `WeakMap` e `WeakSet`, como a anterior, costumam dar a entender que a chave é coletada primeiro, liberando o valor para coleta em seguida. Mas pense no caso em que o valor referencia a chave.

```js
const wm = new WeakMap();
const key = {};
wm.set(key, { key });
// Now `key` cannot be garbage collected,
// because the value holds a reference to the key,
// and the value is strongly held in the map!
```

<!-- fala: Criamos um WeakMap e usamos um objeto vazio como chave. O valor que guardamos é outro objeto, com uma propriedade que aponta para a própria chave. Se o mapa mantivesse o valor vivo da maneira habitual, esse caminho de volta impediria a coleta da chave. -->

Se `key` fosse armazenada como uma referência comum, teríamos um ciclo que impediria a coleta tanto da chave quanto do valor, mesmo que nada mais referisse `key`. Afinal, se `key` fosse coletada primeiro, em algum instante `value.key` apontaria para um endereço inexistente, o que não é permitido. Para resolver isso, as entradas de `WeakMap` e `WeakSet` usam [*ephemerons*](https://dl.acm.org/doi/pdf/10.1145/263700.263733), um refinamento do mecanismo de marcação e varredura, em vez de referências comuns. [Barros et al.](https://www.jucs.org/jucs_14_21/eliminating_cycles_in_weak/jucs_14_21_3481_3497_barros.pdf) trazem uma boa descrição do algoritmo na página 4. Em tradução livre, um dos parágrafos diz o seguinte.

> Ephemerons são um refinamento dos pares fracos em que nem a chave nem o valor podem ser classificados como fracos ou fortes. A conectividade da chave determina a conectividade do valor, mas a conectividade do valor não afeta a da chave. […] Quando a coleta de lixo dá suporte a ephemerons, ela ocorre em três fases em vez de duas, a marcação e a varredura.

Para formar uma ideia aproximada, imagine que um `WeakMap` funcionasse como a implementação abaixo.

> [!WARNING]
> O exemplo serve apenas como modelo mental. Ele não é um *polyfill* e está bem distante da implementação real do motor, que se integra ao mecanismo de coleta de lixo.

```js
class MyWeakMap {
  #marker = Symbol("MyWeakMapData");
  get(key) {
    return key[this.#marker];
  }
  set(key, value) {
    key[this.#marker] = value;
  }
  has(key) {
    return this.#marker in key;
  }
  delete(key) {
    delete key[this.#marker];
  }
}
```

<!-- fala: A classe de demonstração cria um símbolo privado que serve como marca. O método set grava o valor no próprio objeto usado como chave, sob esse símbolo. O método get lê o dado, has verifica a presença do símbolo e delete remove a propriedade. A classe não precisa guardar uma lista de objetos. -->

Como você pode ver, `MyWeakMap` nunca mantém uma coleção de chaves. Ele apenas adiciona metadados a cada objeto recebido. Assim, o objeto continua sujeito à coleta por marcação e varredura. Por isso, não há como percorrer as chaves de um `WeakMap` nem limpar o `WeakMap` inteiro, operação que também exigiria conhecer a coleção completa de chaves.

Para saber mais sobre essas APIs, veja o guia de [coleções com chaves](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Keyed_collections).

<a name="weakrefs_and_finalizationregistry"></a>
### WeakRef e FinalizationRegistry

> [!NOTE]
> `WeakRef` e `FinalizationRegistry` permitem inspecionar diretamente o funcionamento da coleta de lixo. [Evite usá-los sempre que possível](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakRef#avoid_where_possible), pois há pouquíssimas garantias sobre seu comportamento em tempo de execução.

Toda variável cujo valor é um objeto contém uma referência a ele. Essas referências são *fortes*. Sua existência impede que o coletor marque o objeto como disponível para coleta enquanto a referência estiver acessível. Uma [`WeakRef`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakRef) é uma *referência fraca* a um objeto. Ela permite que o objeto seja coletado e, ao mesmo tempo, mantém a possibilidade de ler seu conteúdo enquanto ele estiver vivo.

Um caso de uso de `WeakRef` é um cache que associa URLs em formato de string a objetos grandes. Não podemos usar `WeakMap` para isso porque ele mantém referências fracas às *chaves*, e não aos *valores*. Se você tem acesso à chave de uma entrada, sempre consegue recuperar o valor de forma determinística, pois o próprio acesso indica que a chave continua viva. Aqui, podemos aceitar `undefined` para uma chave se o valor correspondente já não estiver vivo. Basta calculá-lo de novo. O que queremos evitar é que objetos inacessíveis permaneçam no cache. Podemos usar um `Map` comum em que cada valor é uma `WeakRef` para o objeto, em vez do próprio objeto.

```js
function cached(getter) {
  // A Map from string URLs to WeakRefs of results
  const cache = new Map();
  return async (key) => {
    if (cache.has(key)) {
      const dereferencedValue = cache.get(key).deref();
      if (dereferencedValue !== undefined) {
        return dereferencedValue;
      }
    }
    const value = await getter(key);
    cache.set(key, new WeakRef(value));
    return value;
  };
}

const getImage = cached((url) => fetch(url).then((res) => res.blob()));
```

<!-- fala: A função cached recebe uma função que busca dados e cria um Map. Para cada URL, o cache guarda uma referência fraca ao resultado. Se a chave já existe, tentamos recuperar o objeto com deref. Se ele ainda estiver vivo, devolvemos o resultado imediatamente. Caso contrário, esperamos uma nova busca, guardamos uma referência fraca ao resultado e o devolvemos. A função getImage aplica essa lógica a imagens buscadas pela rede e convertidas em blobs. -->

O objeto [`FinalizationRegistry`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/FinalizationRegistry) oferece um mecanismo ainda mais poderoso de observação da coleta de lixo. Ele permite registrar objetos e receber uma notificação quando forem coletados. No cache do exemplo, mesmo quando os próprios blobs estão livres para coleta, os objetos `WeakRef` que apontam para eles continuam no mapa. Com o tempo, o `Map` pode acumular muitas entradas inúteis. Um `FinalizationRegistry` permite fazer a limpeza nesse caso.

```js
function cached(getter) {
  // A Map from string URLs to WeakRefs of results
  const cache = new Map();
  // After each value is garbage collected, the callback might
  // eventually be called with the key in the cache as argument,
  // allowing us to remove the cache entry
  const registry = new FinalizationRegistry((key) => {
    // Note: it's important to test that the WeakRef is indeed empty.
    // Otherwise, the callback may be called after a new object has been
    // added with this key, and that new, alive object gets deleted
    if (!cache.get(key)?.deref()) {
      cache.delete(key);
    }
  });
  return async (key) => {
    if (cache.has(key)) {
      // Note: there are no guarantees when (or even if) the registry's
      // callback will fire, so it is still possible to see a WeakRef in
      // the cache even if it is empty
      const dereferencedValue = cache.get(key).deref();
      if (dereferencedValue !== undefined) {
        return dereferencedValue;
      }
    }
    const value = await getter(key);
    cache.set(key, new WeakRef(value));
    registry.register(value, key);
    return value;
  };
}

const getImage = cached((url) => fetch(url).then((res) => res.blob()));
```

<!-- fala: A nova versão mantém o cache e cria um registro de finalização. Depois de uma busca, registra o resultado com a chave correspondente. Se o objeto for coletado, o callback poderá receber essa chave mais tarde. Antes de removê-la, ele confirma que a referência atual está vazia. Essa verificação protege uma imagem nova que talvez já tenha sido armazenada para a mesma URL. Na leitura, continuamos verificando se a referência ainda tem valor, pois não há garantia de quando a limpeza vai rodar, nem mesmo de que ela vá rodar. -->

Por motivos de desempenho e segurança, não há garantia de quando o callback será chamado nem de que será chamado. Use-o apenas para tarefas de limpeza que não sejam críticas. Há formas mais determinísticas de gerenciar recursos, como [`try...finally`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/try...catch), que sempre executa o bloco `finally`. `WeakRef` e `FinalizationRegistry` existem exclusivamente para otimizar o uso de memória em programas que ficam em execução por muito tempo.

Para conhecer melhor as APIs de [`WeakRef`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakRef) e [`FinalizationRegistry`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/FinalizationRegistry), consulte as páginas de referência.
