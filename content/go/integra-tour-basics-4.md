Uma função pode receber zero ou mais argumentos.

Neste exemplo, `add` recebe dois parâmetros do tipo `int`.

Repare que o tipo vem **depois** do nome da variável.

Para entender por que os tipos são escritos dessa forma, leia o [artigo sobre a sintaxe de declarações em Go](https://go.dev/blog/gos-declaration-syntax).

```go
package main

import "fmt"

func add(x int, y int) int {
	return x + y
}

func main() {
	fmt.Println(add(42, 13))
}
```

<!-- fala: Na declaração de add, primeiro vem o nome de cada parâmetro, xis e ípsilon, e depois o tipo inteiro de cada um. Depois dos parênteses, int é o tipo do resultado. A função soma os dois argumentos. Com quarenta e dois e treze, o programa imprime cinquenta e cinco. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
