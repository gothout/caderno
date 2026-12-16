Um `switch` sem condição equivale a `switch true`.

Essa construção pode deixar mais clara uma sequência longa de testes encadeados com `if` e `else`.

```go
package main

import (
	"fmt"
	"time"
)

func main() {
	t := time.Now()
	switch {
	case t.Hour() < 12:
		fmt.Println("Good morning!")
	case t.Hour() < 17:
		fmt.Println("Good afternoon.")
	default:
		fmt.Println("Good evening.")
	}
}
```

<!-- fala: O programa consulta a hora atual. O primeiro teste verifica se a hora é menor que doze e dá bom dia. Se essa condição falhar, o segundo teste verifica se ainda não são dezessete horas e dá boa tarde. Nos demais horários, o programa dá boa noite. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
