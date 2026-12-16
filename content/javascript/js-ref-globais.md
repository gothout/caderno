O console do navegador reconhece `parseInt` e `document` sem precisar de imports. Só o primeiro pertence à biblioteca padrão do ECMAScript. Abra esta referência para consultar recursos disponíveis diretamente ou através do objeto global.

## Valores globais

| Nome | Uso e cuidado |
| --- | --- |
| [`globalThis`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/globalThis) | Nome padronizado para acessar o valor global de `this` em diferentes hosts. O conjunto de APIs disponíveis depende do ambiente. |
| [`undefined`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/undefined) | Valor de uma variável inicializada sem conteúdo explícito, de um campo ausente ou de uma função que terminou sem devolver valor. |
| [`Infinity`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Infinity) | Infinito positivo. A divisão de `1` por `0` com Number produz esse valor. |
| [`NaN`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/NaN) | Resultado numérico inválido. Teste com `Number.isNaN`. |

## Funções globais

| Nome | Uso e cuidado |
| --- | --- |
| [`parseInt`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/parseInt), [`parseFloat`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/parseFloat) | Interpretam um prefixo numérico. Em `parseInt(texto, 10)`, o segundo argumento escolhe a base decimal. |
| [`isNaN`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/isNaN), [`isFinite`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/isFinite) | Fazem conversão numérica antes do teste. As versões em `Number` permitem exigir um valor já numérico. |
| [`encodeURI`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/encodeURI), [`decodeURI`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/decodeURI) | Codificam ou decodificam uma URI completa, levando em conta seus separadores estruturais. |
| [`encodeURIComponent`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/encodeURIComponent), [`decodeURIComponent`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/decodeURIComponent) | Tratam uma parte isolada. Úteis ao inserir um nome que contém espaço, barra ou ponto de interrogação. |
| [`eval`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/eval) | Avalia uma string como código. Para ler dados estruturados recebidos de outro sistema, prefira `JSON.parse`. |
| [`escape`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/escape), [`unescape`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/unescape) | Recursos legados. Em código novo, escolha a função apropriada para uma URI ou um componente. |

```js
const titulo = "Leitura / revisão?";
const trecho = encodeURIComponent(titulo);
console.log(trecho, decodeURIComponent(trecho));
console.log(parseInt("45min", 10), Number("45min"));
console.log(isFinite("45"), Number.isFinite("45"));
```

O último teste dá `true` e `false`. Para aceitar apenas uma duração inteira válida, verifique o texto vazio, converta a entrada inteira e aplique `Number.isInteger`. O prefixo extraído por `parseInt` não confirma a validade do campo inteiro.
