O `switch` avalia os casos de cima para baixo e para assim que encontra uma correspondência.

Considere o exemplo a seguir.

```go
switch i {
case 0:
case f():
}
```

<!-- fala: O switch compara i primeiro com zero e depois com o resultado de uma chamada da função efe. -->

Se `i == 0`, a função `f` nem chega a ser chamada.

**Observação.** No Go Playground, o relógio sempre parece começar em 10 de novembro de 2009, às 23 horas em UTC. Fica como exercício descobrir o significado dessa data.

```go
package main

import (
	"fmt"
	"time"
)

func main() {
	fmt.Println("When's Saturday?")
	today := time.Now().Weekday()
	switch time.Saturday {
	case today + 0:
		fmt.Println("Today.")
	case today + 1:
		fmt.Println("Tomorrow.")
	case today + 2:
		fmt.Println("In two days.")
	default:
		fmt.Println("Too far away.")
	}
}
```

<!-- fala: O programa pergunta quando chega o sábado. Primeiro consulta o dia da semana. Depois compara o sábado com hoje, amanhã e daqui a dois dias, nessa ordem. Se nenhum bater, responde que ainda falta muito. Na data inicial do Playground, uma terça-feira, é essa a mensagem que aparece. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
