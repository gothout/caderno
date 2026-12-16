Um literal de struct cria um novo valor de struct a partir da lista de valores dos campos.

Com a sintaxe `Nome:`, você pode informar apenas alguns dos campos. Quando os campos aparecem com nome, a ordem deles é indiferente.

O prefixo especial `&` devolve um ponteiro para o valor da struct.

```go
package main

import "fmt"

type Vertex struct {
	X, Y int
}

var (
	v1 = Vertex{1, 2}  // has type Vertex
	v2 = Vertex{X: 1}  // Y:0 is implicit
	v3 = Vertex{}      // X:0 and Y:0
	p  = &Vertex{1, 2} // has type *Vertex
)

func main() {
	fmt.Println(v1, p, v2, v3)
}
```

<!-- fala: O primeiro vértice recebe um e dois pela posição dos campos. O segundo informa apenas xis igual a um, então ípsilon fica em zero. O terceiro começa com os dois campos zerados. A variável pê recebe o endereço de outro vértice com um e dois. Na saída, vemos o primeiro vértice, o ponteiro indicado pelo e comercial e, em seguida, o segundo e o terceiro vértices. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
