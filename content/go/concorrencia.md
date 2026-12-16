Imagine que uma tela mostre o total de minutos de centenas de cadernos. Abrir uma goroutine por caderno pode ocupar recursos demais. Vamos limitar o número de tarefas ativas e devolver os resultados na ordem de entrada.

## Defina o contrato

A função recebe um contexto, uma quantidade de trabalhadores e uma lista de cadernos. Cada caderno é um slice de durações. Para a entrada `{{10, 5}, {20}, {}}`, queremos `[15 20 0]`. Se a operação for cancelada, o chamador receberá o erro do contexto.

Os cálculos são deliberadamente pequenos para podermos conferir o resultado. Somar alguns inteiros em sequência seria mais rápido. O padrão é útil quando há trabalho independente que realmente custa tempo.

## Monte a experiência

Crie uma pasta vazia, rode `go mod init exemplo.local/lote` e salve o arquivo `main.go`.

```go
package main

import (
    "context"
    "errors"
    "fmt"
    "sync"
)

func totais(ctx context.Context, limite int, cadernos [][]int) ([]int, error) {
    if limite < 1 {
        return nil, errors.New("limite deve ser positivo")
    }
    indices := make(chan int)
    saida := make([]int, len(cadernos))
    var grupo sync.WaitGroup

    for i := 0; i < limite && i < len(cadernos); i++ {
        grupo.Add(1)
        go func() {
            defer grupo.Done()
            for indice := range indices {
                soma := 0
                for _, minutos := range cadernos[indice] {
                    if ctx.Err() != nil {
                        return
                    }
                    soma += minutos
                }
                saida[indice] = soma
            }
        }()
    }

envio:
    for i := range cadernos {
        select {
        case <-ctx.Done():
            break envio
        case indices <- i:
        }
    }
    close(indices)
    grupo.Wait()
    if err := ctx.Err(); err != nil {
        return nil, err
    }
    return saida, nil
}

func main() {
    dados := [][]int{{10, 5}, {20}, {}}
    valores, err := totais(context.Background(), 2, dados)
    fmt.Println(valores, err)
}
```

Execute `go run .`. O programa imprime `[15 20 0] <nil>`.

## Por que esse código termina

O produtor entrega cada índice uma vez e fecha o canal ao fim do envio. Um trabalhador sai quando o canal se esgota ou ao observar um cancelamento durante a soma. O produtor também observa `ctx.Done()` para não esperar indefinidamente por trabalhadores que já saíram.

O rótulo `envio` faz diferença. Um `break` sem rótulo nesse ponto encerraria apenas o `select`. O programa ainda percorreria o restante da entrada.

A função registra cada trabalhador com `Add` antes de iniciar a goroutine. O `defer grupo.Done()` executa mesmo nas saídas antecipadas. `Wait` impede que o resultado seja lido enquanto algum trabalhador ainda pode escrever.

## Onde está a proteção dos dados

Cada trabalhador grava em uma posição distinta de um slice já alocado. Nenhuma goroutine aumenta o slice com `append` e a função não consome os valores antes de `Wait`. A entrada é compartilhada somente para leitura. Se outro código alterar os dados simultaneamente, esse acordo deixa de valer.

## Exercício com solução

Crie `main_test.go`. Verifique uma entrada vazia e um cancelamento que já aconteceu antes da execução. Tente escrever os testes e depois compare.

```go
package main

import (
    "context"
    "errors"
    "slices"
    "testing"
)

func TestTotais(t *testing.T) {
    dados := [][]int{{2, 3}, {7}, {}, {4, 4, 4}}
    obtido, err := totais(context.Background(), 3, dados)
    if err != nil || !slices.Equal(obtido, []int{5, 7, 0, 12}) {
        t.Fatalf("totais = %v, erro = %v", obtido, err)
    }
    vazio, err := totais(context.Background(), 1, nil)
    if err != nil || len(vazio) != 0 {
        t.Fatalf("entrada vazia = %v, erro = %v", vazio, err)
    }
    ctx, cancelar := context.WithCancel(context.Background())
    cancelar()
    if _, err := totais(ctx, 2, dados); !errors.Is(err, context.Canceled) {
        t.Fatalf("esperava cancelamento, recebi %v", err)
    }
}
```

Em uma plataforma com suporte ao detector de corridas, execute `go test -race -count=20 ./...`. O detector observa as execuções realizadas. Um teste que passa aumenta a confiança, mas não prova que toda execução possível está livre de corridas.

A próxima pergunta é como entregar um resultado para o navegador. Vamos montar um serviço com a biblioteca padrão.
