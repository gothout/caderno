Agora os métodos `Abs` e `Scale` foram reescritos como funções.

Mais uma vez, tente remover o `*` da linha 16. Você consegue explicar por que o comportamento muda? O que mais precisou alterar para o exemplo compilar?

Se ainda tiver dúvida, avance para a [próxima página](https://go.dev/tour/methods/6).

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

func Scale(v *Vertex, f float64) {
	v.X = v.X * f
	v.Y = v.Y * f
}

func main() {
	v := Vertex{3, 4}
	Scale(&v, 10)
	fmt.Println(Abs(v))
}
```

<!-- fala: A função Scale recebe o endereço do vértice e o fator dez. Ela modifica as coordenadas e, por isso, a função Abs exibe cinquenta. Ao retirar o asterisco da declaração, Scale passa a esperar um vértice por valor. Retire também o e comercial antes de vê na chamada. O programa compila, mas agora o resultado é cinco, pois Scale recebeu uma cópia. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
