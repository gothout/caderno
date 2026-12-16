Uma pessoa lendo a documentação de `leitura.Total` precisa saber o que a função aceita, como ela trata uma entrada vazia e em qual unidade devolve o resultado. Tudo isso pode ficar junto ao código. Vamos escrever uma página de documentação que inclui um exemplo verificável com `go test`.

## Documente o comportamento observável

Em uma pasta vazia, execute `go mod init example/leitura`. Salve este arquivo como `leitura.go`. Um **doc comment** precede a declaração diretamente, sem uma linha vazia entre o comentário e o código.

```go
// Package leitura resume sessões de estudo medidas em minutos.
//
// # Durações
//
// A função [Total] recebe minutos já arredondados.
// Para durações com precisão menor que um minuto, veja [time.Duration].
package leitura

// Minutos representa o tempo acumulado em uma ou mais sessões.
type Minutos int

// Total soma as durações positivas de sessoes.
// Uma entrada vazia ou nil resulta em zero.
func Total(sessoes []int) Minutos {
    var n Minutos
    for _, s := range sessoes {
        if s > 0 {
            n += Minutos(s)
        }
    }
    return n
}
```

O primeiro parágrafo apresenta o package. Uma linha de comentário vazia separa parágrafos. O título precedido de `#` abre uma seção. As referências a símbolos entre colchetes podem se tornar links na documentação. Use `go doc .`, `go doc Total` e `go doc -src Total` para comparar a apresentação geral, a descrição e a implementação.

Para um tipo exportado, descreva se o zero value já pode ser usado e se os métodos admitem chamadas simultâneas. Para constantes e variáveis agrupadas, explique a relação do conjunto e detalhe os membros que precisam de esclarecimento. Para um comando executável, use o comentário do package `main` para documentar como invocá-lo.

## Faça o exemplo participar da suíte

Crie `leitura_test.go`. O sufixo `_test` no nome do package permite usar a biblioteca como um consumidor externo.

```go
package leitura_test

import (
    "fmt"

    "example/leitura"
)

func ExampleTotal() {
    fmt.Println(leitura.Total([]int{12, -3, 18}))
    // Output: 30
}
```

Execute `go test -v ./...` e depois `go doc -ex Total` no Go 1.27. O prefixo `Example` seguido de `Total` associa o exemplo à função. O comentário `Output:` define o texto esperado. Troque 18 por 20 e observe a falha. A soma mudou para 32 e a documentação ainda prometia 30.

## Links e manutenção

Para incluir linhas de código no comentário, recue-as em relação ao texto dos demais parágrafos. Para uma lista, deixe cada item em sua linha. `gofmt` ajuda a normalizar a apresentação. Uma linha começando com `//go:` pode ser uma diretiva de ferramenta e segue regras próprias.

## Exercício resolvido

Adicione um segundo exemplo para `nil`. Use `func ExampleTotal_vazio()`, chame `fmt.Println(leitura.Total(nil))` e informe `// Output: 0`. O sufixo iniciado por letra minúscula permite documentar outro cenário para o mesmo símbolo sem criar nomes de função repetidos.
