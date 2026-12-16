Uma regra de pontuação soma os pontos da aula a um bônus e depois aplica um multiplicador. A expressão `base + bonus * fator` multiplica apenas o bônus. Escreva `(base + bonus) * fator` para que o total participe da multiplicação.

## Valores e operações

| Família | Operadores e observações |
| --- | --- |
| Acesso e chamada | `obj.campo`, `obj[chave]`, `fn()`, `obj?.campo`, `fn?.()`. Um acesso opcional interrompe a cadeia contínua se o valor for nulo ou indefinido. |
| Construção e contexto | `new`, `new.target`, `this`, `super`, `import.meta` e `import()` dependem da posição e do tipo de código. |
| Atualização | `++i` e `--i` devolvem o novo valor. `i++` e `i--` devolvem o anterior. |
| Unários | `typeof` informa o tipo aparente, `void` avalia e devolve `undefined`, `delete` remove uma propriedade quando permitido. `+x` converte para Number, `-x` troca o sinal, `!x` inverte a condição. |
| Aritmética | `**` calcula potência. `*`, `/` e `%` multiplicam, dividem e devolvem o resto. `+` e `-` combinam termos. A adição também concatena strings. |
| Relações | `<`, `<=`, `>`, `>=` comparam valores. `in` consulta uma propriedade. `instanceof` consulta normalmente a cadeia de prototypes ou o protocolo de instância. |
| Igualdade | `===` e `!==` evitam conversão de tipo. `==` e `!=` permitem coerção segundo regras específicas. |
| Lógica | `&&`, `\|\|` e `??` selecionam operandos por curto-circuito. O ternário `teste ? a : b` avalia um ramo. |
| Bits | `&`, `\|`, `^` e `~` aplicam operações bit a bit. `<<`, `>>` e `>>>` deslocam bits. O último não aceita BigInt. |
| Pausa e produção | `await` aguarda a resolução de um valor. `yield` entrega um passo e `yield*` delega a outro iterable. |
| Expansão e vírgula | `...` expande valores ou propriedades em posições permitidas. O operador de vírgula avalia da esquerda para a direita e devolve o último resultado. |

## Atribuições simples e compostas

`x = y` grava o valor de `y` em `x`. As formas `+=`, `-=`, `*=`, `/=`, `%=` e `**=` combinam operação e escrita. Para bits também existem `&=`, `|=`, `^=`, `<<=`, `>>=` e `>>>=`.

As variantes lógicas `&&=`, `||=` e `??=` só avaliam a parte direita quando a condição de escrita é satisfeita. Com destructuring, `const [primeiro, ...resto] = lista` separa a cabeça e os demais itens.

```js
const dados = { volume: 0 };
let calculos = 0;
function padrao() {
  calculos++;
  return 50;
}
dados.volume ??= padrao();
dados.brilho ??= padrao();
console.log(dados, calculos);
console.log(2 ** 3 ** 2, (2 ** 3) ** 2);
```

O padrão foi calculado uma única vez. A exponenciação associa da direita para a esquerda e fornece 512 no primeiro cálculo e 64 no segundo. Consulte a [tabela de precedência](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Operator_precedence) ao combinar famílias diferentes.
