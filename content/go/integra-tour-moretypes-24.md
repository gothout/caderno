Funções também são valores. Você pode passá-las de um lugar a outro como faz com qualquer outro valor.

Uma função pode servir tanto de argumento para outra função quanto de valor de retorno.

```go
package main

import (
	"fmt"
	"math"
)

func compute(fn func(float64, float64) float64) float64 {
	return fn(3, 4)
}

func main() {
	hypot := func(x, y float64) float64 {
		return math.Sqrt(x*x + y*y)
	}
	fmt.Println(hypot(5, 12))

	fmt.Println(compute(hypot))
	fmt.Println(compute(math.Pow))
}
```

<!-- fala: A função compute recebe uma função de dois números e chama essa função com três e quatro. Dentro de main, uma função calcula a hipotenusa pela raiz da soma dos quadrados. Com cinco e doze, ela devolve treze. Passada para compute, recebe três e quatro e devolve cinco. Ao passar math ponto Pow para compute, obtemos três elevado a quatro, ou seja, oitenta e um. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
