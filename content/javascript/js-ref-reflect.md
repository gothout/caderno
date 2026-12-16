Uma biblioteca quer observar o acesso aos campos de uma ficha sem alterar como os getters são chamados. A trap precisa permitir que o getter observe o receptor certo. `Reflect.get` fornece um terceiro argumento para isso.

```js
const base = {
  titulo: "Caderno",
  get etiqueta() { return this.titulo.toUpperCase(); }
};

const leituras = [];
const observado = new Proxy(base, {
  get(alvo, chave, receptor) {
    leituras.push(chave);
    return Reflect.get(alvo, chave, receptor);
  }
});

console.log(observado.etiqueta);
console.log(leituras);
```

O registro mostra `etiqueta` e `titulo`. Como o receptor foi repassado, o `this` do getter usa o proxy. Uma leitura direta de `alvo[chave]` faria o getter operar no próprio alvo e a segunda consulta entraria por outro caminho.

## Correspondência entre operações e traps

Os nomes das traps do [handler de Proxy](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Proxy/Proxy) coincidem com os métodos abaixo. Uma trap pode observar, validar e encaminhar a operação. Se estiver ausente, o comportamento padrão segue para o alvo.

| Operação | Método de Reflect |
| --- | --- |
| Consultar ou gravar um campo, inclusive com receptor explícito | [`get`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Reflect/get), [`set`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Reflect/set) |
| Verificar presença com `in` ou remover com `delete` | [`has`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Reflect/has), [`deleteProperty`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Reflect/deleteProperty) |
| Definir ou consultar atributos de uma propriedade própria | [`defineProperty`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Reflect/defineProperty), [`getOwnPropertyDescriptor`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Reflect/getOwnPropertyDescriptor) |
| Enumerar todas as chaves próprias, inclusive Symbols | [`ownKeys`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Reflect/ownKeys) |
| Consultar ou definir o prototype | [`getPrototypeOf`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Reflect/getPrototypeOf), [`setPrototypeOf`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Reflect/setPrototypeOf) |
| Verificar ou impedir a extensão com novos campos | [`isExtensible`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Reflect/isExtensible), [`preventExtensions`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Reflect/preventExtensions) |
| Chamar uma função com `this` e uma lista de argumentos | [`apply`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Reflect/apply) |
| Executar uma construção com `new`, permitindo definir `newTarget` | [`construct`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Reflect/construct) |

`Reflect.set` ou `Reflect.defineProperty` podem retornar falso quando o alvo rejeita a mudança. Não informe sucesso artificialmente. A linguagem verifica restrições de propriedades não configuráveis, chaves obrigatórias e objetos não extensíveis. Para encerrar o acesso depois de uma etapa, use [`revocable`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Proxy/revocable) e a função `revoke` devolvida com o proxy.
