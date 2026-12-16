Uma variável declarada sem valor inicial explícito recebe o *zero value*, o valor zero de seu tipo.

Os valores zero são os seguintes.

- Para tipos numéricos, `0`.
- Para o tipo booleano, `false`.
- Para strings, `""`, a string vazia.

```go
package main

import "fmt"

func main() {
	var i int
	var f float64
	var b bool
	var s string
	fmt.Printf("%v %v %v %q\n", i, f, b, s)
}
```

<!-- fala: O exemplo declara um inteiro, um número de ponto flutuante, um booleano e uma string. Printf mostra zero, zero, falso e duas aspas sem nada entre elas. O último marcador de formato coloca aspas na string para deixar o valor vazio visível. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
