Quando só sobra a condição, você também pode retirar os dois pontos e vírgulas. O `while` de C se escreve `for` em Go.

```go
package main

import "fmt"

func main() {
	sum := 1
	for sum < 1000 {
		sum += sum
	}
	fmt.Println(sum)
}
```

<!-- fala: A condição vem logo depois da palavra for. Enquanto a soma estiver abaixo de mil, o programa dobra o valor. O cálculo começa em um, passa por dois, quatro, oito e assim por diante. O primeiro valor que já não atende à condição é mil e vinte e quatro, e ele aparece na saída. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
