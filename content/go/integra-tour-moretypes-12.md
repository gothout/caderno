O valor zero de um slice é `nil`.

Nesse estado, o comprimento e a capacidade são iguais a zero, e o slice não tem um array de base.

```go
package main

import "fmt"

func main() {
	var s []int
	fmt.Println(s, len(s), cap(s))
	if s == nil {
		fmt.Println("nil!")
	}
}
```

<!-- fala: A declaração var cria o slice de inteiros sem inicializá-lo. A primeira impressão mostra colchetes vazios, comprimento zero e capacidade zero. O teste de igualdade com nil é verdadeiro. Por isso, a segunda linha exibe nil com um ponto de exclamação. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
