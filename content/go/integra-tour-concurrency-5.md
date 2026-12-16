A instrução `select` permite que uma goroutine espere por várias operações de comunicação.

O `select` bloqueia até que um dos casos possa ser executado. Quando isso acontece, ele executa aquele caso. Se vários estiverem prontos, escolhe um deles ao acaso.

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

<!-- fala: O gerador de Fibonacci usa select para escolher entre enviar o próximo número pelo primeiro canal e receber um aviso de parada pelo segundo. Uma goroutine lê e imprime dez números, de zero até trinta e quatro. Depois envia zero pelo canal quit. Ao receber esse sinal, o gerador escreve quit e retorna. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
