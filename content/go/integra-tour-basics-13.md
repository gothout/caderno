A expressão `T(v)` converte o valor `v` para o tipo `T`.

Veja algumas conversões numéricas.

```go
var i int = 42
var f float64 = float64(i)
var u uint = uint(f)
```

<!-- fala: O inteiro i recebe quarenta e dois. A variável efe recebe esse valor convertido para float de sessenta e quatro bits. Por fim, u recebe o valor de efe convertido para um inteiro sem sinal. -->

Você também pode escrever as mesmas conversões de forma mais simples.

```go
i := 42
f := float64(i)
u := uint(f)
```

<!-- fala: Agora as três declarações usam a forma curta. As conversões continuam explícitas, primeiro com float sessenta e quatro, depois com uint. -->

Em Go, atribuir um valor de um tipo a uma variável de outro tipo exige uma conversão explícita, ao contrário do que acontece em C. Tente remover as conversões para `float64` ou para `uint` no exemplo e veja o que acontece.

```go
package main

import (
	"fmt"
	"math"
)

func main() {
	var x, y int = 3, 4
	var f float64 = math.Sqrt(float64(x*x + y*y))
	var z uint = uint(f)
	fmt.Println(x, y, z)
}
```

<!-- fala: Xis vale três e ípsilon vale quatro. A soma dos quadrados é vinte e cinco. O programa converte esse inteiro em ponto flutuante antes de calcular a raiz quadrada. Depois, converte a raiz em inteiro sem sinal. A saída mostra três, quatro e cinco. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
