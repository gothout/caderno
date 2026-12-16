Você pode declarar métodos cujo receiver é um ponteiro.

Nesse caso, o tipo do receiver é escrito como `*T` para algum tipo `T`. O próprio `T` não pode ser um ponteiro como `*int`.

No exemplo, o método `Scale` está definido em `*Vertex`.

Métodos com receiver por ponteiro podem alterar o valor para o qual o receiver aponta. É o que `Scale` faz neste programa. Como é comum que um método precise modificar seu receiver, receivers por ponteiro aparecem com mais frequência que receivers por valor.

Experimente remover o `*` da declaração de `Scale`, na linha 16, e observe como o comportamento muda.

Com um receiver por valor, `Scale` trabalha com uma cópia do `Vertex` original. É o mesmo comportamento de qualquer outro argumento de função. Para mudar o valor de `Vertex` declarado em `main`, o método `Scale` precisa de um receiver por ponteiro.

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

func (v *Vertex) Scale(f float64) {
	v.X = v.X * f
	v.Y = v.Y * f
}

func main() {
	v := Vertex{3, 4}
	v.Scale(10)
	fmt.Println(v.Abs())
}
```

<!-- fala: O método Scale multiplica as duas coordenadas pelo fator recebido. O vértice começa com três e quatro. Ao multiplicar por dez, os campos passam a trinta e quarenta e o método Abs devolve cinquenta. Se tirar o asterisco do receiver, Scale modifica só uma cópia. O vértice original continua com as coordenadas três e quatro, e a saída passa a cinco. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
