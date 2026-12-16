Um slice pode conter elementos de qualquer tipo, inclusive outros slices.

```go
package main

import (
	"fmt"
	"strings"
)

func main() {
	// Create a tic-tac-toe board.
	board := [][]string{
		[]string{"_", "_", "_"},
		[]string{"_", "_", "_"},
		[]string{"_", "_", "_"},
	}

	// The players take turns.
	board[0][0] = "X"
	board[2][2] = "O"
	board[1][2] = "X"
	board[1][0] = "O"
	board[0][2] = "X"

	for i := 0; i < len(board); i++ {
		fmt.Printf("%s\n", strings.Join(board[i], " "))
	}
}
```

<!-- fala: O tabuleiro de jogo da velha é um slice de três linhas. Cada linha é um slice de três strings, que começam com um traço baixo. Os jogadores alternam cinco jogadas. O laço une as casas de cada linha com espaços e imprime o tabuleiro. A linha de cima tem xis, casa vazia e xis. A do meio tem ó, casa vazia e xis. A de baixo tem duas casas vazias e ó. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
