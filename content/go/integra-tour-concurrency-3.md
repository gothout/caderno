Um channel pode ter um *buffer*. Para criar um channel com buffer, passe o tamanho do buffer como segundo argumento a `make`.

```go
ch := make(chan int, 100)
```

<!-- fala: A linha declara um canal com espaço para cem valores inteiros. -->

Um envio para um channel com buffer só fica bloqueado quando o buffer está cheio. O recebimento fica bloqueado quando o buffer está vazio.

Modifique o exemplo para tentar colocar mais valores do que cabem no buffer e veja o que acontece.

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

<!-- fala: O canal do programa tem capacidade para dois inteiros. Os envios de um e dois cabem no buffer. As duas leituras seguintes imprimem um e depois dois. Se você inserir um terceiro envio antes da primeira leitura, o canal ficará cheio. A única goroutine vai esperar por uma leitura que ela mesma não conseguirá executar. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
