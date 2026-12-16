Uma caixa de texto com o conteúdo “15” parece conter um número. Ao ler sua propriedade `value`, porém, o navegador fornece uma string. É importante escolher em que momento transformar esse texto em uma quantidade.

## Identifique o tipo

```js
const entrada = "15";
const minutos = Number(entrada);
let total = 10;

console.log(typeof entrada, typeof minutos);
console.log(entrada + total);
total += minutos;
console.log(total);
```

A primeira saída mostra os tipos string e number. A segunda junta duas representações textuais em “1510”. Depois da conversão, a soma numérica produz 25. Use `const` quando o vínculo mantém o mesmo valor. Use `let` quando precisa reatribuir, como no acumulador.

## Reconheça valores ausentes

Um booleano pode ser verdadeiro ou falso. `undefined` costuma indicar que uma informação ainda não foi fornecida. `null` permite representar deliberadamente a ausência de um valor. Uma conversão numérica inválida pode resultar em `NaN`.

```js
const bruto = "   ";
const quantidade = Number(bruto);
const valida = bruto.trim() !== "" && Number.isFinite(quantidade);
console.log(valida);
```

O teste de texto vazio é necessário porque a conversão de uma string com espaços resulta em zero. O método `trim` remove espaços das extremidades, produzindo outra string. O operador `&&` exige que as duas condições sejam satisfeitas.

### Experimente e confira

Aceite apenas minutos inteiros e positivos. Uma solução depois da conversão é `Number.isInteger(quantidade) && quantidade > 0`. Teste com “20”, “2.5”, “0” e “vinte”. Apenas a primeira entrada deve passar.
