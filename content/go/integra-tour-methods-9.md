Um tipo de interface é definido por um conjunto de assinaturas de métodos.

Uma variável de um tipo de interface pode guardar qualquer valor que implemente esses métodos.

**Observação.** Há um erro no código do exemplo, na linha 22. O tipo por valor `Vertex` não implementa `Abser` porque o método `Abs` foi definido apenas em `*Vertex`, o tipo ponteiro.

```go
package main

import (
	"fmt"
	"math"
)

type Abser interface {
	Abs() float64
}

func main() {
	var a Abser
	f := MyFloat(-math.Sqrt2)
	v := Vertex{3, 4}

	a = f  // a MyFloat implements Abser
	a = &v // a *Vertex implements Abser

	// In the following line, v is a Vertex (not *Vertex)
	// and does NOT implement Abser.
	a = v

	fmt.Println(a.Abs())
}

type MyFloat float64

func (f MyFloat) Abs() float64 {
	if f < 0 {
		return float64(-f)
	}
	return float64(f)
}

type Vertex struct {
	X, Y float64
}

func (v *Vertex) Abs() float64 {
	return math.Sqrt(v.X*v.X + v.Y*v.Y)
}
```

<!-- fala: A interface Abser exige um método Abs que devolva um float de sessenta e quatro bits. O tipo MyFloat define o método por valor. Por isso, podemos atribuir efe à interface a. Para Vertex, só o ponteiro tem o método exigido. O endereço de vê funciona. Já a atribuição do próprio vê causa o erro de compilação. Se comentar essa linha, o ponteiro continua na interface e o resultado é cinco. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
