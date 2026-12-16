Assim como `for`, um `if` pode começar com uma instrução curta que é executada antes de avaliar a condição.

As variáveis declaradas nessa instrução só ficam em escopo até o fim do `if`.

Experimente usar `v` no último `return` da função.

```go
package main

import (
	"fmt"
	"math"
)

func pow(x, n, lim float64) float64 {
	if v := math.Pow(x, n); v < lim {
		return v
	}
	return lim
}

func main() {
	fmt.Println(
		pow(3, 2, 10),
		pow(3, 3, 20),
	)
}
```

<!-- fala: A função pow calcula a potência e guarda o resultado em vê, antes do teste. Se vê for menor que o limite, a função devolve vê. Caso contrário, devolve o limite. Três ao quadrado passa no teste e resulta em nove. Três ao cubo é vinte e sete, acima do segundo limite. A saída é nove e vinte. Fora do if, o nome vê já não existe. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
