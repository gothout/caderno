A forma do laço `for` que usa `range` percorre um slice ou um map.

Ao percorrer um slice, você recebe dois valores em cada iteração. O primeiro é o índice. O segundo é uma cópia do elemento que está nesse índice.

```go
package main

import "fmt"

var pow = []int{1, 2, 4, 8, 16, 32, 64, 128}

func main() {
	for i, v := range pow {
		fmt.Printf("2**%d = %d\n", i, v)
	}
}
```

<!-- fala: O slice guarda as potências de dois, começando em um e terminando em cento e vinte e oito. A cada volta, i recebe o índice e vê recebe uma cópia do número. O programa mostra dois elevado a zero igual a um, dois elevado a um igual a dois, e assim por diante, até dois elevado a sete igual a cento e vinte e oito. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
