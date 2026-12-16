Acrescentar novos elementos a um slice é uma operação tão comum que Go oferece a função embutida `append`. A [documentação do pacote builtin](https://go.dev/pkg/builtin/#append) explica o funcionamento da função.

```go
func append(s []T, vs ...T) []T
```

<!-- fala: A assinatura representa um slice de elementos do tipo tê, seguido de uma quantidade variável de valores do mesmo tipo. O resultado também é um slice desses elementos. -->

O primeiro parâmetro de `append`, chamado `s`, é um slice com elementos do tipo `T`. Os demais argumentos são valores do tipo `T` a acrescentar ao slice.

O resultado de `append` é um slice com todos os elementos do slice original, seguidos dos valores fornecidos.

Se o array de base de `s` for pequeno demais para receber todos os valores, um array maior será alocado. O slice devolvido passa a apontar para esse novo array.

Para saber mais sobre slices, leia o artigo [Go Slices: usage and internals](https://go.dev/blog/go-slices-usage-and-internals).

```go
package main

import "fmt"

func main() {
	var s []int
	printSlice(s)

	// append works on nil slices.
	s = append(s, 0)
	printSlice(s)

	// The slice grows as needed.
	s = append(s, 1)
	printSlice(s)

	// We can add more than one element at a time.
	s = append(s, 2, 3, 4)
	printSlice(s)
}

func printSlice(s []int) {
	fmt.Printf("len=%d cap=%d %v\n", len(s), cap(s), s)
}
```

<!-- fala: O programa começa com um slice nil. A primeira chamada de append acrescenta o número zero. A segunda acrescenta um. A terceira inclui dois, três e quatro de uma vez. A cada chamada, o resultado volta para a variável ésse. A função printSlice mostra como o comprimento, a capacidade e os elementos mudam ao longo do caminho. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
