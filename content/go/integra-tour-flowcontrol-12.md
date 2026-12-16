A instrução `defer` adia a execução de uma chamada até o momento em que a função que a contém está prestes a retornar.

Os argumentos da chamada adiada são avaliados imediatamente. A chamada em si só é executada quando a função que a contém vai retornar.

```go
package main

import "fmt"

func main() {
	defer fmt.Println("world")

	fmt.Println("hello")
}
```

<!-- fala: A primeira linha dentro de main pede para imprimir world, mas usa defer. A próxima chamada imprime hello na hora. Quando main está para terminar, a chamada que ficou guardada imprime world. Assim, a saída começa com hello e termina com world. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
