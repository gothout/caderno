A instrução de inicialização e a de atualização são opcionais.

```go
package main

import "fmt"

func main() {
	sum := 1
	for ; sum < 1000; {
		sum += sum
	}
	fmt.Println(sum)
}
```

<!-- fala: A soma começa em um, antes do laço. Entre os dois pontos e vírgulas fica apenas a condição. Enquanto a soma for menor que mil, o corpo soma o número a ele mesmo. Assim, a cada passagem, o valor dobra. Ao chegar a mil e vinte e quatro, o laço termina e o programa imprime o valor. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
