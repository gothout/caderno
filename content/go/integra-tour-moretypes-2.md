Uma `struct` é um conjunto de campos.

```go
package main

import "fmt"

type Vertex struct {
	X int
	Y int
}

func main() {
	fmt.Println(Vertex{1, 2})
}
```

<!-- fala: O exemplo define um tipo chamado Vertex, com dois campos inteiros, xis e ípsilon. A função main cria um valor desse tipo com as coordenadas um e dois. Println exibe os dois campos juntos, entre chaves. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
