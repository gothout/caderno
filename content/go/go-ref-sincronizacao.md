Duas goroutines finalizam sessões de estudo. O resumo precisa registrar quantas sessões terminaram e quantos minutos foram acumulados. Se outra goroutine ler esses dois resultados no meio de uma atualização, poderá enxergar um número de sessões incompatível com a duração total.

## Proteja a regra inteira

```go
package main

import (
    "fmt"
    "sync"
    "sync/atomic"
)

type Resumo struct {
    mu sync.Mutex
    sessoes, minutos int
}

func (r *Resumo) registrar(n int) {
    r.mu.Lock()
    defer r.mu.Unlock()
    r.sessoes++
    r.minutos += n
}

func (r *Resumo) ler() (int, int) {
    r.mu.Lock()
    defer r.mu.Unlock()
    return r.sessoes, r.minutos
}

func main() {
    var r Resumo
    var invalidas atomic.Int64
    var wg sync.WaitGroup
    for _, n := range []int{15, 25, -1} {
        wg.Go(func() {
            if n <= 0 {
                invalidas.Add(1)
                return
            }
            r.registrar(n)
        })
    }
    wg.Wait()
    fmt.Println(r.ler())
    fmt.Println(invalidas.Load())
}
```

O resultado é duas sessões, quarenta minutos e uma entrada inválida. A versão usa `WaitGroup.Go`, disponível a partir do Go 1.25. O método registra e inicia uma tarefa. A função passada a ele deve terminar sem panic. `Wait` aguarda todas as tarefas registradas.

## Escolha por responsabilidade

[sync](https://pkg.go.dev/sync@go1.27.4) oferece `Mutex` para exclusão mútua. Um `RWMutex` permite várias leituras simultâneas ou uma única escrita. `Once` e `OnceValue` atendem a inicializações que devem ocorrer uma única vez. `Cond` permite esperar por uma condição compartilhada, que precisa ser conferida novamente em um laço depois de `Wait`. Evite copiar esses tipos depois do primeiro uso.

[sync/atomic](https://pkg.go.dev/sync/atomic@go1.27.4) permite operações indivisíveis sobre uma variável, como `Add` e `Load` em `atomic.Int64`. No programa, as entradas inválidas formam um contador independente. Transformar os dois campos do resumo em contadores atômicos separados ainda deixaria uma leitora observar uma combinação intermediária.

## Exercício resolvido

Retire o `Wait` e execute em uma pasta de testes. O resumo pode aparecer antes de todas as sessões chegarem, mesmo quando a trava impede conflitos de memória. A trava protege a coerência de uma leitura. O WaitGroup estabelece o momento em que o trabalho terminou. Restaure a espera e compare com a [aula de race detector](go-ref-race.md).
