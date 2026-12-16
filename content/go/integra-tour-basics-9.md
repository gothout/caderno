Uma declaração `var` pode incluir inicializadores, um para cada variável.

Se você fornecer o inicializador, pode omitir o tipo. A variável assume o tipo do valor usado para inicializá-la.

```go
package main

import "fmt"

var i, j int = 1, 2

func main() {
	var c, python, java = true, false, "no!"
	fmt.Println(i, j, c, python, java)
}
```

<!-- fala: As variáveis i e jota são inteiros e começam com um e dois. Dentro de main, as outras três recebem os valores verdadeiro, falso e a string no com um ponto de exclamação. Go deduz dois booleanos e uma string. O programa imprime os cinco valores nessa ordem. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
