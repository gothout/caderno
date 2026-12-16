As linhas de uma planilha exportada têm o formato `Go [25 min]`. O título pode variar, mas os minutos precisam ocupar uma posição específica. Uma expressão regular descreve o formato e também permite recuperar as partes que interessam.

## Capture as partes do registro

```go
package main

import (
    "fmt"
    "regexp"
)

func main() {
    linha := regexp.MustCompile(`^(.+?) \[([0-9]+) min\]$`)
    for _, s := range []string{"Go [25 min]", "HTML [8 min]", "Vue [x min]"} {
        partes := linha.FindStringSubmatch(s)
        if partes == nil {
            fmt.Println("revisar", s)
            continue
        }
        fmt.Println(partes[1], partes[2])
    }
}
```

Os sinais `^` e `$` delimitam a linha. Cada par de parênteses forma um grupo de captura. A posição zero do resultado contém a correspondência inteira. As posições um e dois guardam o título e os dígitos. A linha sobre Vue precisa de revisão.

## Escolha a ferramenta pela pergunta

[regexp](https://pkg.go.dev/regexp@go1.27.4) compila um padrão e realiza buscas. `MustCompile` é adequado para um padrão fixo escrito no programa, pois causa panic se a expressão for inválida. Se o usuário fornecer o padrão, use `Compile` e mostre o erro. Para procurar somente um trecho literal, `strings.Contains` já resolve a tarefa.

[regexp/syntax](https://pkg.go.dev/regexp/syntax@go1.27.4) expõe a representação interna do padrão. `syntax.Parse` cria uma árvore que uma ferramenta de análise pode percorrer. Para procurar um trecho muitas vezes no mesmo documento grande, [index/suffixarray](https://pkg.go.dev/index/suffixarray@go1.27.4) prepara um índice com `suffixarray.New`. O método `Lookup` retorna posições em bytes, sem garantir ordem crescente. O custo de construir o índice precisa compensar a quantidade de buscas.

## E se a entrada parecer um programa?

Um **token** é uma unidade reconhecida durante a leitura, como um número ou identificador. [text/scanner](https://pkg.go.dev/text/scanner@go1.27.4) separa essas unidades com `Scanner.Init` e `Scan`. Para o texto `minutos = 25` você pode distinguir o nome, o sinal de igualdade e o inteiro. Para apresentar os resultados em colunas, [text/tabwriter](https://pkg.go.dev/text/tabwriter@go1.27.4) interpreta tabulações na saída e alinha as células. Finalize o `Writer` com `Flush`.

## Exercício resolvido

Aceite apenas um ou dois dígitos na duração. Substitua `[0-9]+` por `[0-9]{1,2}`. O padrão ainda aceita `00`. Converta os dígitos com `strconv.Atoi` e rejeite zero se a regra de duração exigir um número positivo. Essa etapa mantém a validação numérica explícita.
