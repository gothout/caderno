Uma biblioteca quer reconhecer o título “Café” mesmo se a entrada usar maiúsculas ou um acento formado por caracteres separados. A solução mais simples mantém os títulos originais e cria versões temporárias para comparação.

```js
function chave(texto) {
  return texto.normalize("NFC").trim().toLocaleLowerCase("pt-BR");
}
const indice = ["Café", "Ciência", "Poesia"];
const termo = " CAFE\u0301 ";
console.log(indice.filter(titulo => chave(titulo) === chave(termo)));
console.log(indice[0]);
```

A busca reconhece `Café` e a apresentação mantém a inicial maiúscula. Normalizar a representação Unicode não remove automaticamente os acentos. Se a comparação também precisar ignorá-los, experimente um `Intl.Collator` com sensibilidade apropriada.

## Consultar métodos de String

| Operação | Comportamento |
| --- | --- |
| [`length`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/length), [`at`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/at), [`charAt`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/charAt) | O comprimento conta unidades UTF-16. `at(-1)` lê a última. `charAt` devolve string vazia em posição inválida. |
| [`charCodeAt`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/charCodeAt), [`codePointAt`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/codePointAt) | Lê uma unidade UTF-16 ou o ponto de código que começa no índice. |
| [`fromCharCode`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/fromCharCode), [`fromCodePoint`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/fromCodePoint) | Métodos estáticos para criar texto a partir de unidades ou de pontos de código. |
| [`isWellFormed`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/isWellFormed), [`toWellFormed`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/toWellFormed) | Detectam ou substituem unidades substitutas isoladas em UTF-16. |
| [`includes`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/includes), [`startsWith`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/startsWith), [`endsWith`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/endsWith) | Verificam presença, prefixo e sufixo literais. |
| [`indexOf`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/indexOf), [`lastIndexOf`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/lastIndexOf) | Localizam a primeira ou a última posição e devolvem `-1` se não houver ocorrência. |
| [`slice`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/slice), [`substring`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/substring) | Extraem até o índice final exclusivo. `slice` aceita posições negativas. `substring` troca os limites quando necessário. |
| [`trim`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/trim), [`trimStart`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/trimStart), [`trimEnd`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/trimEnd) | Removem espaços das duas extremidades ou de apenas uma. |
| [`padStart`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/padStart), [`padEnd`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/padEnd), [`repeat`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/repeat), [`concat`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/concat) | Preenchem até um comprimento, repetem ou concatenam textos. |
| [`toLowerCase`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/toLowerCase), [`toUpperCase`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/toUpperCase), [`toLocaleLowerCase`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/toLocaleLowerCase), [`toLocaleUpperCase`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/toLocaleUpperCase) | Convertem a caixa com regras padrão ou específicas do locale. |
| [`normalize`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/normalize), [`localeCompare`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/localeCompare) | Normalizam Unicode ou comparam pela ordem linguística. |
| [`split`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/split), [`search`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/search), [`match`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/match), [`matchAll`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/matchAll) | Dividem o texto, encontram o índice de um padrão ou recuperam ocorrências e capturas. `matchAll` devolve um iterator. |
| [`replace`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/replace), [`replaceAll`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/replaceAll) | Devolvem outro texto com substituições por valor ou por função. Um padrão RegExp usado em `replaceAll` precisa da flag global. |
| [`raw`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/raw), [`toString`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/toString), [`valueOf`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/valueOf), [`Symbol.iterator`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/Symbol.iterator) | Tratam partes literais sem interpretar escapes, extraem o texto ou percorrem pontos de código. |

Para extrair o último par de caracteres de um identificador ASCII, use `codigo.slice(-2)`. O método antigo `substr` recebe comprimento como segundo argumento, um detalhe que exige cuidado na migração.
