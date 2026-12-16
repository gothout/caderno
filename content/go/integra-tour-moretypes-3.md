Para acessar os campos de uma struct, use um ponto.

```go
package main

import "fmt"

type Vertex struct {
	X int
	Y int
}

func main() {
	v := Vertex{1, 2}
	v.X = 4
	fmt.Println(v.X)
}
```

<!-- fala: O programa cria um vértice vê com as coordenadas um e dois. A atribuição em vê ponto xis altera apenas a primeira coordenada para quatro. A leitura desse mesmo campo exibe quatro. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
