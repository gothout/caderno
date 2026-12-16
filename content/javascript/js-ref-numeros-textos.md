Um relatório precisa mostrar a duração da aula e preservar o identificador enviado pela API. O primeiro dado participa de cálculos. O segundo pode ter tantos dígitos que um `Number` arredondaria seu valor. A representação correta depende do uso.

## Números em diferentes bases

`Number` representa números em ponto flutuante de precisão dupla. O mesmo valor pode ser escrito em decimal, binário, octal ou hexadecimal. `16`, `0b10000`, `0o20` e `0x10` são iguais. Os separadores em `1_000_000` facilitam a leitura. Em notação científica, `1e6` representa o mesmo número.

```js
const segundos = 7_285;
const horas = Math.floor(segundos / 3600);
const minutos = Math.floor(segundos / 60) % 60;
const resto = segundos % 60;
const partes = [horas, minutos, resto].map(n => String(n).padStart(2, "0"));
const id = BigInt("9007199254740993");
console.log(`Aula ${id} · ${partes.join(":")}`);
console.log(Number.isSafeInteger(Number(id)));
```

A duração é `02:01:25`. O teste final resulta em `false`. Para inteiros que ultrapassam `Number.MAX_SAFE_INTEGER`, use uma string se só precisar conservar o identificador. Se quiser fazer contas inteiras, `BigInt` também aceita literais como `10n`. Uma divisão como `7n / 2n` descarta a fração. Operações aritméticas entre BigInt e Number exigem uma conversão explícita.

## Texto e Unicode

Um **template literal** usa crases, aceita quebras de linha e insere o resultado de expressões entre cifrão e chaves. O texto resultante é imutável. Métodos como `trim` e `toUpperCase` devolvem outra string.

```js
const texto = "A📘";
console.log(texto.length);
console.log([...texto].length);
console.log("é" === "e\u0301".normalize("NFC"));
```

O comprimento vale três unidades UTF-16. A iteração encontra dois pontos de código. Caracteres combinados podem formar um único símbolo visual com vários pontos de código. Para recortar textos respeitando esses grupos, consulte [Intl.Segmenter](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter).

**Experimente** substituir `7_285` por `3_600`. O formato continua estável em `01:00:00` graças a `padStart`.
