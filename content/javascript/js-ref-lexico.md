Antes de executar um programa, o mecanismo distingue nomes, palavras reservadas, literais, operadores e separadores. Um espaço costuma separar partes do código sem alterar seu significado. Uma quebra de linha pode ter efeito gramatical.

## Inserção automática de ponto e vírgula

```js
function primeira() {
  return
    { titulo: "Leitura" };
}
function segunda() {
  return (
    { titulo: "Leitura" }
  );
}
console.log(primeira(), segunda());
```

A primeira função termina em `return` e devolve `undefined`. Na linha seguinte, as chaves podem ser interpretadas como um bloco e `titulo` como um label. A segunda devolve o objeto, pois o parêntese de abertura aparece na mesma linha do retorno.

A **automatic semicolon insertion** atua em pontos específicos da gramática. Uma linha iniciada por parênteses ou colchetes também pode ser lida como continuação da expressão anterior. Se adotar um estilo sem ponto e vírgula, preserve os separadores necessários nesses limites.

## Elementos que o analisador reconhece

| Elemento | Exemplos e regras |
| --- | --- |
| Identificador | `titulo`, `_interno`, `$item` e `ação` podem nomear variáveis. Dígitos podem aparecer depois do primeiro caractere. |
| Palavras reservadas | `class`, `return` e `if` têm significado gramatical. Um objeto ainda pode ter uma chave como `dados.class`. |
| Comentários | `//` vai até o fim da linha. `/* ... */` pode cobrir várias linhas e não aceita outro comentário de bloco aninhado. |
| Hashbang | A primeira linha de um script executável pode começar com `#!/usr/bin/env node` em ambientes que reconhecem essa convenção. |
| Literais | `null`, `false`, `0x10`, `25n`, `"texto"` e `/a+/u` representam valores diretamente no código. |
| Escapes | `\n` representa uma quebra de linha numa string. `\u{1F4D8}` representa um ponto de código Unicode. |

A palavra `throw` exige a expressão na mesma linha de início. Ao contrário do primeiro `return` do exemplo, uma quebra de linha antes do valor lançado gera erro de sintaxe.
