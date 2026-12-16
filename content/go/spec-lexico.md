Ao ler `total += 10`, o compilador reconhece três **tokens**, as unidades que formam o programa. Há um identificador, um operador de atribuição e um número literal. O analisador escolhe a maior sequência válida a cada passo. Assim, `+=` forma uma unidade.

## Comentários, espaços e fim de linha

`//` abre um comentário até o fim da linha. `/*` e `*/` delimitam um comentário que pode ocupar várias linhas. Não há comentários aninhados. Quando as barras aparecem dentro de uma string, elas são parte do texto.

O compilador insere um ponto e vírgula depois de certas linhas. Isso acontece após um identificador, um literal, `break`, `continue`, `fallthrough`, `return`, `++`, `--` e os fechamentos `)`, `]` e `}`. A regra explica por que a chave de abertura de um `if` deve acompanhar a condição.

```go
if total > 0 {
    fmt.Println(total)
}
```

Antes de fechar parênteses ou chaves também há situações em que o ponto e vírgula pode ser omitido.

## Identificadores e palavras reservadas

Estes nomes do manual são válidos.

```go
a
_x9
ThisVariableIsExported
αβ
```

As **keywords** abaixo são palavras que já têm função na linguagem. Elas não podem nomear suas variáveis.

```text
break        default      func         interface    select
case         defer        go           map          struct
chan         else         goto         package      switch
const        fallthrough  if           range        type
continue     for          import       return       var
```

Compare com a lista de operadores e sinais de pontuação.

```text
+    &     +=    &=     &&    ==    !=    (    )
-    |     -=    |=     ||    <     <=    [    ]
*    ^     *=    ^=     <-    >     >=    {    }
/    <<    /=    <<=    ++    =     :=    ,    ;
%    >>    %=    >>=    --    !     ...   .    :
     &^          &^=          ~
```

## Números escritos no programa

Um **literal** escreve um valor diretamente no código. Números inteiros aceitam prefixos de base. Use `0b` para binário, `0o` para octal e `0x` para hexadecimal. O prefixo antigo `0` também indica octal. Por isso `010` vale oito.

```go
42
4_2
0600
0_600
0o600
0O600       // second character is capital letter 'O'
0xBadFace
0xBad_Face
0x_67_7a_2f_cc_40_c6
170141183460469231731687303715884105727
170_141183_460469_231731_687303_715884_105727

_42         // an identifier, not an integer literal
42_         // invalid: _ must separate successive digits
4__2        // invalid: only one _ at a time
0_xBadFace  // invalid: _ must separate successive digits
```

O sublinhado ajuda a agrupar dígitos. Ele pode separar dois dígitos ou aparecer logo após o prefixo de base. No conjunto acima, `_42` é um nome. As três últimas linhas mostram separadores inválidos.

Números de ponto flutuante admitem expoente decimal com `e` ou `E`. A forma hexadecimal exige um expoente binário com `p` ou `P`. Assim, `0x1.8p+1` vale três. O sufixo `i` representa a parte imaginária, como em `2 + 3i`.

## Rune e string

Uma **rune** identifica um code point Unicode. É escrita entre aspas simples. Uma **string** guarda uma sequência de bytes. Use aspas duplas para interpretar escapes como `\n` e acentos graves para preservar o conteúdo bruto. Na forma bruta, caracteres de retorno de carro são descartados.

```go
`abc`                // same as "abc"
`\n
\n`                  // same as "\\n\n\\n"
"\n"
"\""                 // same as `"`
"Hello, world!\n"
"日本語"
"\u65e5本\U00008a9e"
"\xff\u00FF"
"\uD800"             // illegal: surrogate half
"\U00110000"         // illegal: invalid Unicode code point
```

Os dois últimos exemplos estão errados porque indicam pontos Unicode inválidos. Um escape hexadecimal de dois dígitos representa um byte. Os escapes Unicode de quatro ou oito dígitos representam um code point, que pode ocupar vários bytes na string.

## Desafio

Qual é a diferença entre `len("á")` e `len([]rune("á"))`, usando a forma composta de á? A primeira expressão conta dois bytes em UTF-8. A segunda conta uma rune. Em texto com acentos combinantes, contar runes também pode dar um resultado diferente da quantidade de letras percebida por quem lê.
