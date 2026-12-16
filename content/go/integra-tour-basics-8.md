A declaração `var` declara uma lista de variáveis. Assim como na lista de parâmetros de uma função, o tipo vem por último.

Você pode usar `var` tanto no nível do pacote quanto dentro de uma função. O exemplo mostra os dois casos.

```go
package main

import "fmt"

var c, python, java bool

func main() {
	var i int
	fmt.Println(i, c, python, java)
}
```

<!-- fala: O pacote declara três variáveis booleanas, com os nomes das linguagens C, Python e Java. Dentro de main, a variável i é um inteiro. Como nenhuma recebe valor inicial explícito, a saída mostra zero seguido de três valores falsos. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
