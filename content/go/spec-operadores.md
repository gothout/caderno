Ao ler `2 + 3 * 4`, executamos primeiro a multiplicação. Essa prioridade também existe para comparações, operações com bits e decisões lógicas.

## Precedence

**Precedence** representa a prioridade de cada grupo de operadores. No quadro da especificação, cinco é a maior prioridade entre os operadores binários.

```text
Precedence    Operator
    5             *  /  %  <<  >>  &  &^
    4             +  -  |  ^
    3             ==  !=  <  <=  >  >=
    2             &&
    1             ||
```

Operadores unários, como a negação `!`, se aplicam antes dos binários. Quando a prioridade é a mesma, a associação é da esquerda para a direita. Assim, `20 / 5 * 2` vale oito. Use parênteses quando duas leituras parecerem plausíveis.

## Divisão, resto e overflow

Na divisão inteira, a parte fracionária é descartada em direção a zero. O resto acompanha o sinal do dividendo.

```text
 x     y     x / y     x % y
 5     3       1         2
-5     3      -1        -2
 5    -3      -1         2
-5    -3       1        -2
```

Dividir uma variável inteira por zero causa `panic`. Em uma expressão constante, a divisão por zero já é rejeitada pelo compilador.

**Overflow** é o estouro do intervalo de representação. Para um inteiro sem sinal de oito bits, somar um a uma variável que vale 255 dá zero. Os inteiros com sinal também podem ultrapassar o limite em execução. Não use uma comparação que pressuponha que `x+1` sempre será maior que `x`.

## Bits e ponto flutuante

`&` conserva bits presentes nos dois lados. `|` reúne os bits ligados. `^` identifica bits diferentes e `&^` limpa da esquerda os bits indicados à direita. `<<` e `>>` deslocam posições. A quantidade de deslocamento precisa ser não negativa.

Números de ponto flutuante têm precisão limitada. Algumas operações podem ser combinadas pela implementação, com arredondamento apenas no resultado. Quando a representação intermediária importa, é preciso entender os arredondamentos exigidos pela conversão explícita.

## Comparações e condições

`==` e `!=` exigem tipos comparáveis. Slices, maps e funções só podem ser comparados diretamente com `nil`. Strings aceitam concatenação com `+` e comparação pela ordem dos bytes. A ordenação de palavras com acento pode, portanto, divergir da ordem de um dicionário.

Os operadores `&&` e `||` usam **short-circuit**, a avaliação que evita o segundo lado quando o primeiro já decide o resultado.

```go
if len(nomes) > 0 && nomes[0] == "Ana" {
    fmt.Println("Ana abre a lista")
}
```

## Endereços e comunicação

`&x` obtém o endereço de um valor endereçável. `*p` acessa o dado indicado por um ponteiro. `<-ch` espera um valor em um channel. Com `v, ok := <-ch`, `ok` informa se o valor veio de um envio ou se o channel fechado já estava vazio.

## Desafio

Pode inverter os dois lados do `&&` no exemplo? Se a lista puder estar vazia, não. O acesso a `nomes[0]` aconteceria antes da verificação e poderia causar `panic`.
