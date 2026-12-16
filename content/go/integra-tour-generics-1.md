É possível escrever funções em Go que trabalham com vários tipos usando parâmetros de tipo. Esses parâmetros aparecem entre colchetes, antes dos argumentos da função.

```go
func Index[T comparable](s []T, x T) int
```

<!-- fala: A função Index declara um parâmetro de tipo tê com a restrição comparable. Depois recebe um slice de elementos do tipo tê e um valor xis desse mesmo tipo. O resultado é um inteiro. -->

A declaração indica que `s` é um slice de qualquer tipo `T` que satisfaça a restrição predefinida `comparable`. O valor `x` também tem esse tipo.

A restrição `comparable` permite usar os operadores `==` e `!=` com valores do tipo. Neste exemplo, aproveitamos isso para comparar um valor com os elementos do slice até encontrar uma correspondência. A função `Index` funciona com qualquer tipo que aceite essa comparação.

```go
package main

import "fmt"

// Index returns the index of x in s, or -1 if not found.
func Index[T comparable](s []T, x T) int {
	for i, v := range s {
		// v and x are type T, which has the comparable
		// constraint, so we can use == here.
		if v == x {
			return i
		}
	}
	return -1
}

func main() {
	// Index works on a slice of ints
	si := []int{10, 20, 15, -10}
	fmt.Println(Index(si, 15))

	// Index also works on a slice of strings
	ss := []string{"foo", "bar", "baz"}
	fmt.Println(Index(ss, "hello"))
}
```

<!-- fala: O laço percorre os índices e os valores do slice. Assim que um elemento é igual ao que procuramos, a função devolve seu índice. Se o laço terminar sem encontrar nada, devolve menos um. No slice de inteiros, quinze está no índice dois. No slice de strings, a palavra hello não aparece. A saída mostra dois e depois menos um. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
