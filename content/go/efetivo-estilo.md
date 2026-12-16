Abra um arquivo que você escreveu há uma semana. Sem ler o corpo das funções, consegue explicar para que servem? A escolha dos nomes e dos comentários afeta o tempo que você leva para responder. Vamos usar o guia **Effective Go** para melhorar um pequeno package de leitura.

O guia original reúne práticas usadas desde o início de Go. Algumas partes mostram APIs antigas. Para módulos e recursos que chegaram depois, consulte também as aulas de [workspaces](workspaces.md) e [generics](generics.md). Os trechos curtos deste guia mostram escolhas de escrita e podem depender de declarações ao redor.

## Delegue a formatação

O exemplo oficial começa com dois campos de comprimentos diferentes.

```go
type T struct {
    name string // name of the object
    value int // its value
}
```

O `gofmt` organiza os tipos e os comentários em colunas.

```go
type T struct {
    name    string // name of the object
    value   int    // its value
}
```

Em uma pasta de prática, salve o exemplo em `t.go` com a linha `package exemplo` no início. Execute `gofmt -d t.go` para ver a diferença. O parâmetro `-w` escreve a versão formatada no arquivo. Para formatar os packages do módulo, use `go fmt ./...` na raiz.

O formatador escolhe a indentação com tabs e decide onde precisa de espaços. Ele também respeita muitas das quebras de linha que você escreveu. Uma chamada longa continua sendo sua responsabilidade. Quando dividir os argumentos em várias linhas e deixar o parêntese de fechamento na linha seguinte, inclua uma vírgula depois do último argumento.

## Escreva para quem vai chamar a função

O nome do package aparece em cada chamada. Um nome curto e descritivo evita repetições. Na biblioteca padrão, `bytes.Buffer` já diz de qual package vem o tipo. No seu projeto, uma chamada como `leitura.Total(sessoes)` pode ser suficiente para explicar a soma.

Um **getter** é um método que consulta uma propriedade. Quando precisar dele, use um nome como `Owner`. O **setter** correspondente, que altera a propriedade, pode se chamar `SetOwner`. Observe como o código fica no ponto de uso.

```go
owner := obj.Owner()
if owner != user {
    obj.SetOwner(user)
}
```

Interfaces pequenas costumam receber nomes como `Reader` e `Writer`. Esses nomes criam expectativas. Uma interface chamada `Reader` que tenha um método `Read` deve respeitar a assinatura e o comportamento conhecidos por quem usa `io.Reader`.

Use **MixedCaps**, a convenção que separa palavras com letras maiúsculas dentro do nome. Exemplos são `tempoTotal` e `TempoTotal`. A inicial maiúscula de um nome declarado no nível do package permite o acesso por outros packages. Preserve siglas conhecidas em nomes como `userID` e `HTTPClient`.

## Faça um comentário virar documentação

Um **doc comment** é um comentário imediatamente antes da declaração que ele documenta. Procure dizer qual é o contrato, incluindo comportamentos que a assinatura deixa em aberto. Quando uma função for exportada, comece a explicação pelo nome dela para facilitar a leitura fora do arquivo.

Em outra pasta, execute `go mod init example/leitura` e crie `leitura.go`.

```go
// Package leitura calcula o tempo dedicado a sessões de estudo.
package leitura

// Total soma as durações em minutos e ignora valores negativos.
// Uma lista vazia produz zero.
func Total(sessoes []int) int {
    total := 0
    for _, minutos := range sessoes {
        if minutos > 0 {
            total += minutos
        }
    }
    return total
}
```

Rode `go doc .` e depois `go doc Total`. A primeira consulta apresenta o package. A segunda mostra a assinatura e o comentário específico. A [referência de doc comments](https://go.dev/doc/comment) descreve também links, listas e exemplos de código.

## Exercício resolvido

A função `leitura.GetTotalReadingMinutes` já soma os minutos das sessões e ignora negativos. Como simplificar o nome sem perder a informação sobre a unidade? Use `leitura.Total` com o contrato do exemplo. Se o mesmo package também trabalhar com horas e segundos, `leitura.TotalMinutos` pode esclarecer a escolha. Ao renomear uma função já publicada, avalie o impacto nos programas que a importam.
