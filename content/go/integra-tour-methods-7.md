Também existe uma conveniência equivalente no sentido inverso.

Se uma função declara um argumento por valor, você precisa passar um valor daquele tipo específico.

```go
var v Vertex
fmt.Println(AbsFunc(v))  // OK
fmt.Println(AbsFunc(&v)) // Compile error!
```

<!-- fala: AbsFunc aceita a variável vê do tipo Vertex. Ao passar o endereço de vê, você recebe um erro de compilação. -->

Na chamada de um método com receiver por valor, você pode usar tanto o valor quanto um ponteiro para ele.

```go
var v Vertex
fmt.Println(v.Abs()) // OK
p := &v
fmt.Println(p.Abs()) // OK
```

<!-- fala: A primeira chamada usa vê ponto Abs. Na segunda, o programa guarda o endereço de vê em pê e chama pê ponto Abs. Ambas funcionam. -->

Nesse caso, o Go interpreta a chamada `p.Abs()` como `(*p).Abs()`.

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

func AbsFunc(v Vertex) float64 {
	return math.Sqrt(v.X*v.X + v.Y*v.Y)
}

func main() {
	v := Vertex{3, 4}
	fmt.Println(v.Abs())
	fmt.Println(AbsFunc(v))

	p := &Vertex{4, 3}
	fmt.Println(p.Abs())
	fmt.Println(AbsFunc(*p))
}
```

<!-- fala: O método Abs e a função AbsFunc calculam a mesma distância. Com o vértice três, quatro, podemos passar vê diretamente para a função. Com o ponteiro para quatro, três, precisamos escrever o asterisco antes de pê ao chamar AbsFunc. Para chamar o método, basta pê ponto Abs. As quatro chamadas devolvem cinco. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
