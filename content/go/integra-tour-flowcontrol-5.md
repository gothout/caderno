A sintaxe de `if` em Go segue a mesma ideia de `for`. A expressão dispensa os parênteses `( )` ao redor, mas as chaves `{ }` são obrigatórias.

```go
package main

import (
	"fmt"
	"math"
)

func sqrt(x float64) string {
	if x < 0 {
		return sqrt(-x) + "i"
	}
	return fmt.Sprint(math.Sqrt(x))
}

func main() {
	fmt.Println(sqrt(2), sqrt(-4))
}
```

<!-- fala: A função que calcula a raiz devolve uma string. Se xis for negativo, ela chama a si mesma com o sinal invertido e acrescenta a letra i ao resultado. Para os demais valores, calcula a raiz com o pacote math e converte o resultado em texto. Assim, para dois e menos quatro, aparecem a raiz de dois, perto de um vírgula quarenta e um, e dois i. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
