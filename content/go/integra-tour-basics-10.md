Dentro de uma função, você pode trocar uma declaração `var` com tipo implícito pela forma curta com `:=`.

Fora de uma função, cada declaração começa com uma palavra-chave, como `var` ou `func`. Por isso, a forma `:=` não está disponível nesse contexto.

```go
package main

import "fmt"

func main() {
	var i, j int = 1, 2
	k := 3
	c, python, java := true, false, "no!"

	fmt.Println(i, j, k, c, python, java)
}
```

<!-- fala: Dentro de main, i e jota começam em um e dois, declarados com var. K recebe três pela forma curta. Na linha seguinte, a mesma sintaxe cria de uma só vez as variáveis c, python e java. A saída mostra um, dois, três, verdadeiro, falso e a palavra no com um ponto de exclamação. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
