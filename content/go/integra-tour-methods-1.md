Go não tem classes. Ainda assim, você pode definir métodos em tipos.

Um método é uma função com um argumento especial, chamado *receiver*.

O receiver aparece em sua própria lista de argumentos, entre a palavra-chave `func` e o nome do método.

Neste exemplo, o método `Abs` tem um receiver chamado `v`, do tipo `Vertex`.

```go
package main

import (
	"fmt"
	"math"
)

type Vertex struct {
	X, Y float64
}

func (v Vertex) Abs() float64 {
	return math.Sqrt(v.X*v.X + v.Y*v.Y)
}

func main() {
	v := Vertex{3, 4}
	fmt.Println(v.Abs())
}
```

<!-- fala: A struct Vertex guarda as coordenadas xis e ípsilon. O método Abs usa o receiver vê para acessar esses campos. Calcula a raiz quadrada da soma dos quadrados das duas coordenadas. Em main, criamos o vértice três, quatro e chamamos vê ponto Abs. O resultado é cinco. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
