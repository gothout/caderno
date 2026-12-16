O leitor quer saber quando uma preferência mudou de verdade. Podemos fornecer uma interface que observe a escrita e encaminhe a operação para o objeto original. Isso permite registrar alterações sem repetir o mesmo código em cada atribuição.

## Alvo, handler e traps

O **target** é o objeto observado. O **handler** reúne funções chamadas **traps**, uma para cada operação interceptada. No exemplo, a trap `set` recebe o alvo, a chave, o novo valor e o receptor. Ela deve devolver um booleano indicando se a escrita funcionou.

```js
const preferencias = { fonte: 16 };
const { proxy, revoke } = Proxy.revocable(preferencias, {
  set(alvo, chave, valor, receptor) {
    if (chave === "fonte" && (!Number.isFinite(valor) || valor < 12)) {
      throw new RangeError("Fonte muito pequena");
    }
    const antes = Reflect.get(alvo, chave, receptor);
    const gravou = Reflect.set(alvo, chave, valor, receptor);
    if (gravou && !Object.is(antes, valor)) console.log(chave, valor);
    return gravou;
  }
});

proxy.fonte = 18;
proxy.fonte = 18;
console.log(preferencias.fonte);
revoke();
try {
  console.log(proxy.fonte);
} catch (erro) {
  console.log(erro.name);
}
```

O registro de alteração aparece uma vez. A leitura direta do alvo mostra 18. Depois de `revoke()`, uma consulta por meio do proxy lança `TypeError`. O alvo continua existindo.

## Por que encaminhar com Reflect

`Reflect.get` e `Reflect.set` permitem preservar o receptor usado por getters e setters. `Reflect.apply(fn, contexto, argumentos)` chama uma função com os argumentos de uma lista. `Reflect.defineProperty` devolve um booleano para indicar se uma definição foi possível.

A linguagem impõe **invariants**, regras que a trap precisa respeitar. Um proxy não pode afirmar que alterou livremente uma propriedade própria de dados não configurável e não gravável para outro valor. Para operações que você não precisa interceptar, deixe a trap ausente e use o comportamento padrão.
