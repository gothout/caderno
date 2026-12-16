Quando dois ou mais parâmetros nomeados consecutivos têm o mesmo tipo, você pode escrever o tipo apenas depois do último nome.

Neste exemplo, encurtamos a declaração a seguir.

```go
x int, y int
```

<!-- fala: Na forma mais longa, tanto xis quanto ípsilon vêm acompanhados da palavra int. -->

Ela fica assim.

```go
x, y int
```

<!-- fala: Na forma curta, escrevemos xis, vírgula, ípsilon e só então o tipo int. Ele vale para os dois parâmetros. -->

```go
package main

import "fmt"

func add(x, y int) int {
	return x + y
}

func main() {
	fmt.Println(add(42, 13))
}
```

<!-- fala: A função add ainda soma dois inteiros e devolve um inteiro. Mudou apenas a forma de declarar os parâmetros. A chamada com quarenta e dois e treze continua produzindo cinquenta e cinco. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
