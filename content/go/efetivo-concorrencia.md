Considere três pessoas pedindo somas a um serviço. Uma pessoa envia os números três, quatro e cinco. Outra envia dez e vinte. Como garantir que cada uma receba a própria resposta mesmo que o segundo cálculo termine primeiro? Vamos seguir a proposta de Effective Go e incluir um channel de resposta em cada pedido.

## Uma atividade e um ponto de encontro

Uma **goroutine** é uma função em execução concorrente com outras atividades do programa. A palavra `go` inicia a chamada. O exemplo oficial agenda uma mensagem para depois de um intervalo.

```go
func Announce(message string, delay time.Duration) {
    go func() {
        time.Sleep(delay)
        fmt.Println(message)
    }()  // Note the parentheses - must call the function.
}
```

Ao retornar de `Announce`, o programa ainda pode estar esperando o intervalo. Se `main` terminar, outras goroutines podem ser encerradas antes de escrever suas mensagens. Para esperar o trabalho, precisamos de uma forma explícita de sincronização. Dormir por um tempo estimado deixa o resultado dependente da velocidade da máquina.

Um **channel** permite enviar valores de um tipo entre goroutines. Sem buffer, envio e recebimento precisam se encontrar. Com um buffer de capacidade dois, até dois valores podem ficar pendentes. O terceiro envio espera surgir espaço. Para sinalizar apenas que uma tarefa terminou, um channel de `struct{}` pode receber um valor vazio ou ser fechado uma única vez por quem concluiu o trabalho.

## Um pedido com seu próprio retorno

O tipo `Request` do guia reúne os argumentos, a função que realizará o cálculo e o caminho por onde a resposta deve voltar.

```go
type Request struct {
    args        []int
    f           func([]int) int
    resultChan  chan int
}
```

O ponto importante é que um channel também é um valor. Podemos colocá-lo em uma struct e enviar essa struct por outro channel. O programa abaixo amplia o exemplo do guia com dois **workers**, goroutines que recebem pedidos até a fila ser fechada. Salve o arquivo completo em `main.go`.

```go
package main

import (
    "fmt"
    "sync"
)

type Request struct {
    args       []int
    f          func([]int) int
    resultChan chan int
}

func sum(a []int) (s int) {
    for _, v := range a {
        s += v
    }
    return
}

func handle(queue <-chan *Request) {
    for req := range queue {
        req.resultChan <- req.f(req.args)
    }
}

func main() {
    queue := make(chan *Request)
    var wg sync.WaitGroup
    for i := 0; i < 2; i++ {
        wg.Add(1)
        go func() {
            defer wg.Done()
            handle(queue)
        }()
    }
    requests := []*Request{
        {[]int{3, 4, 5}, sum, make(chan int, 1)},
        {[]int{10, 20}, sum, make(chan int, 1)},
        {[]int{7}, sum, make(chan int, 1)},
    }
    for _, req := range requests {
        queue <- req
    }
    close(queue)
    for _, req := range requests {
        fmt.Println(<-req.resultChan)
    }
    wg.Wait()
}
```

Execute `go run main.go`. O programa imprime `12`, `30` e `7` nessa ordem. Os workers podem terminar em outra ordem. Quem solicita os cálculos percorre os pedidos na sequência original e lê o channel correspondente a cada um.

## Controle a quantidade de trabalho

O grupo de workers limita quantos cálculos acontecem ao mesmo tempo. Um `sync.WaitGroup` conta quantos workers ainda precisam sair. Ao terminar os envios, `main` fecha a fila. O `range` de cada worker termina depois de consumir os pedidos disponíveis, `Done` reduz a contagem e `Wait` pode retornar.

Outra técnica é usar um channel com buffer como um **semaphore**. Adquira uma vaga enviando um valor antes de criar a goroutine. Libere a vaga ao final com uma recepção em `defer`. Se a aquisição ficar dentro da goroutine, ainda é possível criar uma quantidade enorme de goroutines esperando vagas.

Ao transmitir um ponteiro, ambos os lados continuam capazes de acessar os dados. O programa segue um acordo de uso. Depois do envio, quem pediu a soma deixa os argumentos intactos até o resultado chegar. Esse acordo evita que uma goroutine altere os números enquanto outra os soma.

## Quando o problema permite paralelismo

Concorrência organiza tarefas que podem progredir de maneira independente. Paralelismo acontece quando partes do cálculo realmente executam ao mesmo tempo. O guia divide um vetor em intervalos sem sobreposição. Para `n` posições e `p` partes, a parte de índice `i` começa em `i*n/p` e termina antes de `(i+1)*n/p`, com divisão inteira.

Para dez posições e três partes, os intervalos cobrem os índices de zero a dois, de três a cinco e de seis a nove. Cada worker pode modificar seu próprio trecho se não houver leituras conflitantes dos outros trechos. `runtime.GOMAXPROCS(0)` informa o limite atual de execução simultânea de código Go. Meça o desempenho antes de escolher a divisão. Tarefas muito pequenas podem custar mais para distribuir do que para calcular.

## Reaproveite buffers sem bloquear

O último exemplo do guia mantém uma lista limitada de buffers livres. O cliente procura um buffer disponível. Se a lista estiver vazia, cria outro. Considere que `Buffer`, `load` e `process` pertencem à aplicação.

```go
var freeList = make(chan *Buffer, 100)
var serverChan = make(chan *Buffer)

func client() {
    for {
        var b *Buffer
        // Grab a buffer if available; allocate if not.
        select {
        case b = <-freeList:
            // Got one; nothing more to do.
        default:
            // None free, so allocate a new one.
            b = new(Buffer)
        }
        load(b)              // Read next message from the net.
        serverChan <- b      // Send to server.
    }
}
```

Depois de processar a mensagem, o servidor tenta devolver o buffer à lista.

```go
func server() {
    for {
        b := <-serverChan    // Wait for work.
        process(b)
        // Reuse buffer if there's room.
        select {
        case freeList <- b:
            // Buffer on free list; nothing more to do.
        default:
            // Free list full, just carry on.
        }
    }
}
```

O `default` dentro de `select` evita a espera nos dois lados. Quando a lista está cheia, o buffer extra pode ser recolhido pelo garbage collector se não houver outras referências a ele. Antes de reaproveitar o espaço, limpe o estado da mensagem anterior. Em um serviço real, defina também como parar os dois laços.

## Exercício resolvido

Por que o programa completo usou `make(chan int, 1)` para cada resposta? Desenhe o caso sem buffer. Os dois primeiros workers tentariam entregar os resultados e esperariam uma leitura. Ao mesmo tempo, `main` tentaria enviar o terceiro pedido antes de ler qualquer resposta. Todos ficariam esperando. Esse impasse é um **deadlock**. Uma vaga por pedido é suficiente porque cada pedido produz uma única resposta.
