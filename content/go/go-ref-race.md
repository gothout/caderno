Você executa o teste dez vezes e ele passa. Na décima primeira, o total de sessões aparece menor que o esperado. Esse comportamento pode vir de uma **data race**. Duas operações acessam a mesma região sem a ordem de sincronização necessária e pelo menos uma delas escreve.

## Reproduza em um contador descartável

Em uma pasta nova, execute `go mod init example/contador`. Salve `contador_test.go`. O erro a seguir é proposital e fica limitado ao próprio teste.

```go
package contador

import (
    "sync"
    "testing"
)

func TestContador(t *testing.T) {
    var wg sync.WaitGroup
    var n int
    for i := 0; i < 2; i++ {
        wg.Add(1)
        go func() {
            defer wg.Done()
            for j := 0; j < 1000; j++ {
                n++
            }
        }()
    }
    wg.Wait()
    if n != 2000 {
        t.Fatalf("total = %d", n)
    }
}
```

Execute `go test -race -count=1 .` em uma plataforma compatível. A opção exige suporte do ambiente de compilação, normalmente com cgo e compilador C configurados. Se estiverem disponíveis, as informações do detector incluem os acessos que entraram em conflito e onde as goroutines foram criadas.

## Interprete as linhas do relatório

Um **stack trace** é a sequência de chamadas que levou a uma operação. Localize os trechos de leitura e escrita apontados no seu arquivo. `n++` envolve obter o valor atual, calcular o próximo e gravá-lo. Duas goroutines podem partir do mesmo valor. Mesmo que o total final seja 2000 em alguma execução, os acessos continuam sem coordenação.

O `WaitGroup` garante que a conferência do resultado aconteça depois das duas tarefas. Ele não ordena os incrementos que acontecem dentro delas.

## Corrija o acesso e repita

Declare `var mu sync.Mutex` junto de `n`. Troque cada incremento pelo trecho a seguir no corpo do laço.

```go
mu.Lock()
n++
mu.Unlock()
```

Use `go test -race -count=10 .`. A mesma trava agora envolve toda a leitura e escrita compartilhada. Para um contador independente, `atomic.Int64` com `Add` e `Load` é outra opção. Se vários campos precisam mudar juntos, uma trava em torno da regra completa costuma ser mais fácil de verificar.

## Exercício resolvido

O detector garante a segurança de uma função que nenhum teste chamou? Ele observa os acessos realizados durante a execução instrumentada. Acrescente testes que também percorram cancelamentos, retomadas e caminhos de erro. O custo adicional de CPU e memória torna os números de desempenho desse build pouco representativos do executável comum. Para entender por que a correção funciona, retome as [regras de sincronização](mem-sincronizacao.md).
