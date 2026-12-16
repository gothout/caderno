O texto da aula diz “Capítulo 4, duração 25 min, 3 exercícios”. A informação desejada é 25. Todos os números têm o mesmo formato. O que distingue a duração é o texto que aparece logo depois.

## Verificar sem consumir

Uma **assertion** verifica uma condição em uma posição do texto. Quando a condição é verdadeira, o cursor continua na mesma posição. Um **lookahead** olha para a frente e um **lookbehind** olha para trás.

```js
const resumo = "Capítulo 4, duração 25 min, 3 exercícios";
const valor = resumo.match(/\d+(?=\s*min\b)/);
console.log(valor?.[0]);
console.log(resumo.match(/(?<=Capítulo )\d+/)?.[0]);
console.log(/^Capítulo \d+$/u.test(resumo));
```

Os resultados são `25`, `4` e `false`. Na última expressão, a vírgula e o restante do texto impedem que o fim apareça logo após o número.

| Símbolo | Condição |
| --- | --- |
| `^` e `$` | Início e fim da entrada. Com `m`, também delimitam linhas. |
| `\b` e `\B` | Há ou não há uma fronteira entre caractere de palavra e outro caractere. |
| `(?=...)` e `(?!...)` | O padrão à direita deve aparecer ou deve estar ausente. |
| `(?<=...)` e `(?<!...)` | O padrão à esquerda deve aparecer ou deve estar ausente. |

A definição de palavra de `\b` se apoia em `\w` e pode separar incorretamente termos com acentos. Para dividir frases em palavras conforme o idioma, experimente `Intl.Segmenter`.

**Pratique** extraindo o número de exercícios. No texto acima, `/\d+(?=\s+exercícios)/u` captura apenas `3`. Compare com `/\d+\s+exercícios/u`, que também inclui o espaço e a palavra.
