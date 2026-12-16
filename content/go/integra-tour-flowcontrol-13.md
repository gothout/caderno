O Go coloca as chamadas adiadas em uma pilha. Quando a função retorna, a última chamada que entrou é a primeira a ser executada.

Para saber mais sobre `defer`, leia o [artigo sobre defer, panic e recover](https://go.dev/blog/defer-panic-and-recover).

```go
package main

import "fmt"

func main() {
	fmt.Println("counting")

	for i := 0; i < 10; i++ {
		defer fmt.Println(i)
	}

	fmt.Println("done")
}
```

<!-- fala: O programa avisa que vai contar. O laço percorre os valores de zero a nove e adia a impressão de cada um. O argumento é avaliado a cada passagem. Depois do laço, o programa escreve done, ou seja, terminou. Só na saída de main é que as chamadas guardadas imprimem os números em ordem inversa, de nove até zero. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
