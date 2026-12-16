Lembre-se de que um método é simplesmente uma função com um argumento que serve de receiver.

Veja como escrever `Abs` como função comum, mantendo exatamente o mesmo comportamento.

```go
package main

import (
	"fmt"
	"math"
)

type Vertex struct {
	X, Y float64
}

func Abs(v Vertex) float64 {
	return math.Sqrt(v.X*v.X + v.Y*v.Y)
}

func main() {
	v := Vertex{3, 4}
	fmt.Println(Abs(v))
}
```

<!-- fala: Agora vê, do tipo Vertex, entra entre os parênteses depois do nome Abs, como um parâmetro comum. A função calcula a raiz da soma dos quadrados das coordenadas. Main passa o vértice três, quatro para Abs como argumento. A saída continua sendo cinco. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
