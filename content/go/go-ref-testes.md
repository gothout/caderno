Uma sessão de leitura deve expirar depois de uma hora. Reduzir esse intervalo para um milissegundo no teste torna o resultado sensível à carga da máquina. A biblioteca de testes oferece um ambiente em que o tempo pode avançar sem esperar o relógio real.

## Experimente o relógio virtual

Crie um módulo de estudos e salve o código em `prazo_test.go`. Rode `go test -v .`.

```go
package prazo

import (
    "context"
    "errors"
    "testing"
    "testing/synctest"
    "time"
)

func TestPrazo(t *testing.T) {
    synctest.Test(t, func(t *testing.T) {
        ctx, cancel := context.WithTimeout(t.Context(), time.Hour)
        defer cancel()

        time.Sleep(time.Hour - time.Second)
        if ctx.Err() != nil {
            t.Fatal("expirou antes da hora")
        }
        time.Sleep(time.Second)
        synctest.Wait()
        if !errors.Is(ctx.Err(), context.DeadlineExceeded) {
            t.Fatalf("erro recebido: %v", ctx.Err())
        }
    })
}
```

[testing/synctest](https://pkg.go.dev/testing/synctest@go1.27.4) chama de **bubble** o ambiente isolado em que as goroutines do teste usam o relógio virtual. O tempo avança quando as tarefas relevantes estão bloqueadas de forma reconhecida pelo mecanismo. `Wait` aguarda a estabilização das demais goroutines da bubble. Uma chamada a um servidor remoto ou a um arquivo real não ganha automaticamente o mesmo comportamento. Prefira substitutos em memória quando quiser esse controle.

## Organize casos pequenos

[testing](https://pkg.go.dev/testing@go1.27.4) identifica funções `Test...` com parâmetro `*testing.T`. A chamada `t.Run` cria um **subtest** nomeado. Você pode selecionar uma parte da tabela com `go test -run 'TestValidar/vazio'`. Use `t.Helper` em funções auxiliares para que o relatório aponte o ponto de chamada. `t.Cleanup` registra uma ação para o final do teste e `t.TempDir` oferece uma pasta temporária. Dentro de `synctest.Test`, organize os subtests do lado de fora da bubble.

## Verifique propriedades

[testing/quick](https://pkg.go.dev/testing/quick@go1.27.4) gera entradas para funções que expressam propriedades. O package foi congelado para novos recursos. Para explorar entradas variadas e guardar casos que causaram falha, conheça também o [tutorial de fuzzing](fuzz.md) e o [guia de fuzzing do Go](https://go.dev/security/fuzz).

[testing/cryptotest](https://pkg.go.dev/testing/cryptotest@go1.27.4) oferece `SetGlobalRandom` para testes que precisam controlar a fonte aleatória criptográfica global. O efeito é especial para testes e exige respeitar as limitações de paralelismo. Não reutilize esse mecanismo para gerar valores de uma aplicação real.

## Exercício resolvido

Troque a última espera de um segundo por meio segundo. O prazo ainda terá meio segundo restante e `ctx.Err()` será nulo. A última verificação falhará. Esse caso mostra que você consegue investigar o instante imediatamente anterior à expiração sem introduzir longas pausas nos testes.
