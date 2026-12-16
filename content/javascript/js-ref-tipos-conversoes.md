Um contador mostra 101 minutos em vez de 11. O programa recebeu `"10"` como texto e usou `+ 1`. Em JavaScript, o tipo pertence ao valor. Uma variável pode receber valores de tipos diferentes e certas operações convertem os operandos automaticamente. Essa conversão implícita recebe o nome de **coercion**.

## Prever a conversão

```js
const campo = "10";
console.log(campo + 1, campo - 1, Number(campo) + 1);
console.log(Boolean("false"), Boolean(0), Boolean([]));
console.log(typeof null, typeof undefined, typeof 10n);
console.log(Array.isArray([]), typeof (() => 1));
```

A primeira linha mostra `101`, `9` e `11`. O operador de subtração pede valores numéricos. Com `+`, uma string após a conversão para primitivos induz concatenação. Uma string não vazia se torna verdadeira mesmo quando contém a palavra “false”. Arrays vazios também são verdadeiros.

`typeof null` devolve `"object"` por uma particularidade histórica. Compare com `null` diretamente. Para arrays, a pergunta precisa é `Array.isArray`. Funções são objetos que podem ser chamados e recebem o resultado `"function"` em `typeof`.

## Controlar a conversão de um objeto

```js
const sessao = {
  minutos: 18,
  [Symbol.toPrimitive](preferencia) {
    return preferencia === "string" ? "Leitura de 18 min" : this.minutos;
  }
};
console.log(String(sessao));
console.log(Number(sessao) * 2);
```

O método recebe uma preferência como `"string"`, `"number"` ou `"default"` e precisa devolver um primitivo. Sem ele, a conversão pode consultar `valueOf` e `toString` em ordem que depende da preferência.

**Exercício** decida como tratar um campo ausente, um valor explicitamente nulo e uma duração zero. `Object.hasOwn` distingue a chave ausente. Uma comparação estrita verifica `null` e `Number.isFinite` reconhece o zero como um número válido.
