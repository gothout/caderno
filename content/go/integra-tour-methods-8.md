Há dois motivos para usar um receiver por ponteiro.

O primeiro é permitir que o método modifique o valor para o qual o receiver aponta.

O segundo é evitar uma cópia do valor a cada chamada do método. Isso pode ser mais eficiente, por exemplo, quando o receiver é uma struct grande.

Neste exemplo, tanto `Scale` quanto `Abs` têm um receiver do tipo `*Vertex`, embora `Abs` não precise alterar o valor.

Em geral, convém usar a mesma estratégia em todos os métodos de um determinado tipo. Escolha receivers por valor ou por ponteiro e evite misturar os dois. Nas próximas páginas, você vai ver o motivo.

```go
package main

import (
	"fmt"
	"math"
)

type Vertex struct {
	X, Y float64
}

func (v *Vertex) Scale(f float64) {
	v.X = v.X * f
	v.Y = v.Y * f
}

func (v *Vertex) Abs() float64 {
	return math.Sqrt(v.X*v.X + v.Y*v.Y)
}

func main() {
	v := &Vertex{3, 4}
	fmt.Printf("Before scaling: %+v, Abs: %v\n", v, v.Abs())
	v.Scale(5)
	fmt.Printf("After scaling: %+v, Abs: %v\n", v, v.Abs())
}
```

<!-- fala: A variável vê aponta para um vértice com as coordenadas três e quatro. O programa mostra os campos e o resultado de Abs, que é cinco. Depois, Scale multiplica as coordenadas por cinco. A segunda impressão mostra quinze e vinte, com distância vinte e cinco. Os dois métodos usam o mesmo tipo de ponteiro. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
