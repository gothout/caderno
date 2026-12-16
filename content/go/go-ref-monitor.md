O terceiro codewalk distribui verificações de recursos e mantém um painel de estado. Vamos reproduzir a organização com resultados simulados. Assim podemos prever cada resposta e examinar o comportamento concorrente sem depender de uma conexão de rede.

## Defina quem pode alterar cada dado

O programa separa a fila de recursos a processar do channel de respostas. Dois workers recebem um recurso por vez. Só a goroutine principal pode modificar o map com o último estado conhecido. Essa regra nos permite compreender a ordem dos acessos sem uma trava em cada chave.

```go
package main

import (
    "fmt"
    "sync"
)

type Resource struct {
    name string
    status int
}

type State struct {
    name string
    available bool
}

func poller(in <-chan Resource, out chan<- State) {
    for r := range in {
        out <- State{r.name, r.status >= 200 && r.status < 300}
    }
}

func main() {
    pending := make(chan Resource)
    updates := make(chan State)
    var workers sync.WaitGroup
    for range 2 {
        workers.Add(1)
        go func() {
            defer workers.Done()
            poller(pending, updates)
        }()
    }

    go func() {
        for _, r := range []Resource{
            {"aulas", 200}, {"audios", 503}, {"anotacoes", 204},
        } {
            pending <- r
        }
        close(pending)
        workers.Wait()
        close(updates)
    }()

    current := make(map[string]bool)
    for s := range updates {
        current[s.name] = s.available
    }
    fmt.Println(current["aulas"], current["audios"], current["anotacoes"])
}
```

## Siga o encerramento

Quem produz os pedidos fecha `pending` quando termina os envios. Os workers processam os recursos restantes e saem do `range`. Cada `Done` sinaliza o fim de uma tarefa. Só depois do `Wait` a goroutine coordenadora fecha `updates`. Nesse momento já não há produtores de respostas.

O painel lê resultados enquanto os workers ainda trabalham. Se o próprio painel esperasse o fim de todos antes de começar a receber, os envios sem buffer ficariam bloqueados.

## Da simulação ao desenho do guia

O monitor original usa um ticker para apresentar o estado em intervalos regulares. Cada recurso guarda uma contagem de falhas. O intervalo até uma nova tentativa aumenta quando há falhas seguidas e volta ao normal em uma resposta bem-sucedida. Esse atraso é chamado **backoff**. Em um serviço contínuo, planeje também como cancelar as esperas e parar o ticker.

## Exercício resolvido

Por que os três valores impressos são sempre `true false true` se a ordem de chegada pode mudar? Cada nome aparece uma vez e a leitura final usa chaves explícitas. Acrescente uma segunda resposta para `audios` com outro status. Agora o último resultado a chegar pode variar. Se precisar preservar a atualização mais recente, inclua um número de sequência e só substitua um estado quando o número recebido for maior.
