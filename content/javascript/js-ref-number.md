Ao receber um identificador com muitos dígitos, confirme se a conversão é reversível. A diferença entre dois números inteiros pode desaparecer quando a magnitude excede a faixa segura de Number.

```js
const entrada = "9007199254740993";
const numero = Number(entrada);
const inteiro = BigInt(entrada);
console.log(String(numero) === entrada);
console.log(Number.isInteger(numero), Number.isSafeInteger(numero));
console.log(inteiro + 1n, inteiro.toString(16));
console.log(BigInt.asUintN(8, 257n));
```

O valor arredondado ainda é inteiro, mas perdeu precisão. O quarto resultado mostra `1n` porque a conversão para oito bits sem sinal conserva os oito bits inferiores de 257.

## Number em detalhes

| Membro | Uso |
| --- | --- |
| [`MAX_SAFE_INTEGER`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/MAX_SAFE_INTEGER), [`MIN_SAFE_INTEGER`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/MIN_SAFE_INTEGER) | Delimitam o intervalo em que os inteiros consecutivos são representáveis com segurança. |
| [`MAX_VALUE`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/MAX_VALUE), [`MIN_VALUE`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/MIN_VALUE) | Maior valor finito positivo e menor valor positivo representável acima de zero. |
| [`EPSILON`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/EPSILON) | Diferença entre 1 e o próximo número maior representável. Uma tolerância para comparar medidas precisa considerar sua escala. |
| [`NaN`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/NaN), [`NEGATIVE_INFINITY`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/NEGATIVE_INFINITY), [`POSITIVE_INFINITY`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/POSITIVE_INFINITY) | Resultados especiais para operações inválidas e infinitos com sinal. |
| [`isFinite`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/isFinite), [`isNaN`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/isNaN), [`isInteger`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/isInteger), [`isSafeInteger`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/isSafeInteger) | Testam o valor sem converter strings em números. |
| [`parseInt`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/parseInt), [`parseFloat`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/parseFloat) | Interpretam a parte inicial de uma string como inteiro ou ponto flutuante. |
| [`toFixed`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/toFixed), [`toExponential`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/toExponential), [`toPrecision`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/toPrecision) | Produzem texto com casas fixas, notação exponencial ou quantidade de dígitos significativos. |
| [`toString`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/toString), [`toLocaleString`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/toLocaleString), [`valueOf`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/valueOf) | Escolhem a base, apresentam conforme o locale ou recuperam o valor primitivo. |

## Inteiros grandes

[`BigInt`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt) recebe strings de inteiros, outros BigInts e valores numéricos inteiros. Converter um Number já arredondado não recupera os dígitos originais. Comece pela string enviada na API.

[`asIntN`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt/asIntN), [`asUintN`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt/asUintN) ajustam o valor à quantidade de bits, com ou sem sinal. Os métodos [`toString`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt/toString), [`toLocaleString`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt/toLocaleString), [`valueOf`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt/valueOf) permitem escolher uma base, formatar para leitura ou recuperar um primitivo. Em um contrato JSON convencional, combine com o servidor o envio dos identificadores grandes como strings.
