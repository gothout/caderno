Quando uma parte do programa aguarda dados, outra pode continuar trabalhando. Em Go, uma **goroutine** é uma tarefa agendada pelo ambiente de execução. Um **channel** conecta tarefas e transporta valores de um tipo definido.

## Inicie uma tarefa

```go
package main

import (
	"fmt"
	"time"
)

func say(s string) {
	for i := 0; i < 5; i++ {
		time.Sleep(100 * time.Millisecond)
		fmt.Println(s)
	}
}

func main() {
	go say("world")
	say("hello")
}
```

A chamada com `go` inicia outra tarefa. A chamada seguinte executa na goroutine de `main`. Não conte com uma ordem fixa das palavras. Se `main` terminar, o processo pode encerrar sem esperar pela outra tarefa.

## Receba o resultado

O Tour divide uma soma em duas partes. Cada trabalhador recebe uma região do slice e envia sua soma pelo mesmo channel.

```go
package main

import "fmt"

func sum(s []int, c chan int) {
	sum := 0
	for _, v := range s {
		sum += v
	}
	c <- sum // send sum to c
}

func main() {
	s := []int{7, 2, 8, -9, 4, 0}

	c := make(chan int)
	go sum(s[:len(s)/2], c)
	go sum(s[len(s)/2:], c)
	x, y := <-c, <-c // receive from c

	fmt.Println(x, y, x+y)
}
```

A primeira metade soma 17. A segunda soma menos cinco. Os dois primeiros números podem trocar de posição, mas o total vale 12. Os recebimentos em `main` obrigam essa tarefa a aguardar os resultados.

## Buffer e fechamento

Um **buffer** é o espaço para guardar valores que ainda não foram recebidos. O próximo channel tem duas posições. Tentar um terceiro envio antes das leituras, sem outra goroutine que leia, bloqueia o programa.

```go
package main

import "fmt"

func main() {
	ch := make(chan int, 2)
	ch <- 1
	ch <- 2
	fmt.Println(<-ch)
	fmt.Println(<-ch)
}
```

A função produtora pode avisar que terminou com `close`. Uma leitura na forma `valor, ok := <-c` devolve `ok == false` depois que os valores pendentes foram consumidos e o channel está fechado.

```go
package main

import (
	"fmt"
)

func fibonacci(n int, c chan int) {
	x, y := 0, 1
	for i := 0; i < n; i++ {
		c <- x
		x, y = y, x+y
	}
	close(c)
}

func main() {
	c := make(chan int, 10)
	go fibonacci(cap(c), c)
	for i := range c {
		fmt.Println(i)
	}
}
```

O `range` termina ao detectar essa condição. Coordene o fechamento pelo lado que envia. Enviar para um channel já fechado provoca `panic`.

## Select e encerramento

O `select` permite reagir a mais de uma comunicação. Aqui a função pode enviar outro número de Fibonacci ou receber um pedido de encerramento.

```go
package main

import "fmt"

func fibonacci(c, quit chan int) {
	x, y := 0, 1
	for {
		select {
		case c <- x:
			x, y = y, x+y
		case <-quit:
			fmt.Println("quit")
			return
		}
	}
}

func main() {
	c := make(chan int)
	quit := make(chan int)
	go func() {
		for i := 0; i < 10; i++ {
			fmt.Println(<-c)
		}
		quit <- 0
	}()
	fibonacci(c, quit)
}
```

Se várias operações estiverem disponíveis, uma delas é escolhida. Um `default` permite executar outro trabalho quando nenhuma estiver pronta.

```go
package main

import (
	"fmt"
	"time"
)

func main() {
	start := time.Now()
	tick := time.Tick(100 * time.Millisecond)
	boom := time.After(500 * time.Millisecond)
	elapsed := func() time.Duration {
		return time.Since(start).Round(time.Millisecond)
	}
	for {
		select {
		case <-tick:
			fmt.Printf("[%6s] tick.\n", elapsed())
		case <-boom:
			fmt.Printf("[%6s] BOOM!\n", elapsed())
			return
		default:
			fmt.Printf("[%6s]     .\n", elapsed())
			time.Sleep(50 * time.Millisecond)
		}
	}
}
```

## Desafio

Por que o segundo programa desta aula consegue usar um channel sem buffer? Os trabalhadores executam em goroutines separadas. Eles podem esperar até `main` receber. Se a primeira soma fosse chamada na mesma goroutine antes dos recebimentos, ninguém estaria disponível para receber seu envio.
