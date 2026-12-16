Uma variável declarada na instrução curta de um `if` também fica disponível em qualquer bloco `else` associado a ele.

Em `main`, as duas chamadas de `pow` terminam e devolvem seus resultados antes de começar a chamada de `fmt.Println`.

```go
package main

import (
	"fmt"
	"math"
)

func pow(x, n, lim float64) float64 {
	if v := math.Pow(x, n); v < lim {
		return v
	} else {
		fmt.Printf("%g >= %g\n", v, lim)
	}
	// can't use v here, though
	return lim
}

func main() {
	fmt.Println(
		pow(3, 2, 10),
		pow(3, 3, 20),
	)
}
```

<!-- fala: Para três ao quadrado, a função devolve nove. Para três ao cubo, o programa entra no else e ainda consegue ler vê. Ele exibe primeiro que vinte e sete é maior ou igual a vinte. A função devolve o limite, vinte. Só depois, a chamada de Println em main exibe nove e vinte. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
