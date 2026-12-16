Pense na especificação como uma consulta para quando dois programas parecidos se comportam de maneiras diferentes. Ela define o que uma implementação de Go precisa aceitar e quais resultados a linguagem garante. Os capítulos seguintes usam as regras do Go 1.27. Os trechos da especificação que trazem `…` omitem parte da implementação para destacar uma regra. Alguns exemplos mostram erros de propósito.

## Como ler uma regra de sintaxe

A sigla **EBNF** vem de Extended Backus-Naur Form. É uma maneira de escrever quais sequências de símbolos podem formar uma expressão, uma declaração ou um programa inteiro.

Comece por uma regra pequena do manual.

```text
identifier = letter { letter | unicode_digit } .
```

A primeira parte dá um nome à regra. Depois do sinal de igual, `letter` exige uma letra no começo. As chaves significam que o conteúdo pode aparecer zero ou mais vezes. A barra vertical representa uma escolha entre letra e dígito. Assim, `x` e `x2` passam no teste. `2x` falha logo no começo.

A própria notação segue as regras abaixo.

```text
Syntax      = { Production } .
Production  = production_name "=" [ Expression ] "." .
Expression  = Term { "|" Term } .
Term        = Factor { Factor } .
Factor      = production_name | token [ "…" token ] | Group | Option | Repetition .
Group       = "(" Expression ")" .
Option      = "[" Expression "]" .
Repetition  = "{" Expression "}" .
```

**Production** é uma regra completa. **Expression** reúne alternativas. Cada **Term** é uma sequência, e cada **Factor** pode ser um nome de regra, um símbolo literal ou um agrupamento. Colchetes marcam uma parte opcional. Parênteses agrupam partes. Quando um sinal aparece entre aspas, procure aquele sinal no código real. O ponto ao fim encerra a regra da gramática.

## Bytes e caracteres

Um arquivo Go contém texto Unicode codificado em UTF-8. Um **code point** é o número que identifica um elemento do Unicode. Uma letra visual pode ser formada por mais de um desses números. Go não normaliza automaticamente duas sequências que parecem iguais.

A letra `é` pode ser escrita como um único code point ou como a letra `e` seguida por um acento combinante. As duas representações têm bytes diferentes. Um compilador pode rejeitar o caractere NUL e pode ignorar a marca de ordem de bytes no início do arquivo.

## Letras, dígitos e intervalos

```text
letter        = unicode_letter | "_" .
decimal_digit = "0" … "9" .
binary_digit  = "0" | "1" .
octal_digit   = "0" … "7" .
hex_digit     = "0" … "9" | "A" … "F" | "a" … "f" .
```

O símbolo `…` indica um intervalo na gramática. No código Go, três pontos ASCII separados formam o operador `...`. A especificação permite letras Unicode em identificadores e trata `_` como letra minúscula. Os dígitos de um literal decimal usam o intervalo ASCII de 0 até 9.

## Teste de leitura

`preço2`, `_total` e `1aula` podem ser identificadores? Os dois primeiros podem. O último começa por um dígito. Já `for` tem a forma de um identificador, mas a linguagem reservou essa palavra. O próximo capítulo explica a diferença.
