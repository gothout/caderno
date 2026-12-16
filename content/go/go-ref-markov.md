O segundo codewalk parte de um texto curto em inglês. A expressão `I am` aparece duas vezes. Depois dela vêm palavras diferentes. Se guardarmos essas possibilidades, conseguiremos montar frases que respeitam padrões locais do texto de entrada.

## Monte a tabela à mão

Para a frase `I am not a number! I am a free man!`, o par `I am` tem as continuações `not` e `a`. O par `am a` tem a continuação `free`. Cada par é chamado de **prefix** e cada continuação, de **suffix**. A cadeia de Markov desta aula guarda só as duas últimas palavras para escolher a próxima.

O programa original permite configurar a largura do prefixo pela linha de comando. Para tornar a primeira versão mais fácil de acompanhar, vamos fixá-la em dois e usar um array como chave de map. Como os dois elementos são strings, os arrays podem ser comparados.

```go
package main

import (
    "fmt"
    "math/rand/v2"
    "strings"
)

type Prefix [2]string
type Chain map[Prefix][]string

func (p Prefix) shift(word string) Prefix {
    return Prefix{p[1], word}
}

func build(text string) Chain {
    c := make(Chain)
    var p Prefix
    for _, word := range strings.Fields(text) {
        c[p] = append(c[p], word)
        p = p.shift(word)
    }
    return c
}

func (c Chain) generate(limit int) string {
    var p Prefix
    var result []string
    for len(result) < limit {
        choices := c[p]
        if len(choices) == 0 {
            break
        }
        word := choices[rand.IntN(len(choices))]
        result = append(result, word)
        p = p.shift(word)
    }
    return strings.Join(result, " ")
}

func main() {
    c := build("I am not a number! I am a free man!")
    fmt.Println(c[Prefix{"I", "am"}])
    fmt.Println(c.generate(25))
}
```

## Acompanhe a janela de palavras

O primeiro prefixo contém duas strings vazias. Depois de `I`, a janela passa a conter uma string vazia e `I`. Depois de `am`, ela contém `I` e `am`. O gerador começa na mesma posição inicial e sorteia uma continuação entre as opções guardadas.

Manter ocorrências repetidas preserva a frequência observada. Se uma continuação aparecer três vezes e outra uma vez, cada sorteio terá quatro posições possíveis. Três delas apontam para a primeira opção. O limite de palavras evita uma repetição infinita quando a cadeia contém ciclos.

## Exercício resolvido

Troque a entrada por `Go é simples Go é útil Go é simples`. A chave `Prefix{"Go", "é"}` terá três continuações. Duas são `simples` e uma é `útil`. Para treinar com um arquivo grande, troque `strings.Fields` por um `bufio.Scanner` configurado com `bufio.ScanWords`. Confira `scanner.Err()` ao final. O mapa ainda crescerá com a variedade do texto, mas a leitura já poderá acontecer por partes.
