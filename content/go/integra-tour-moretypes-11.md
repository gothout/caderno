Todo slice tem um *comprimento* e uma *capacidade*.

O comprimento é a quantidade de elementos que o slice contém.

A capacidade é a quantidade de elementos do array de base, contando a partir do primeiro elemento do slice.

Para consultar o comprimento e a capacidade de um slice `s`, use as expressões `len(s)` e `cap(s)`, respectivamente.

Você pode aumentar o comprimento de um slice criando outro slice a partir dele, desde que a capacidade seja suficiente. No exemplo, altere uma das operações para tentar ultrapassar a capacidade e veja o que acontece.

```go
package main

import "fmt"

func main() {
	s := []int{2, 3, 5, 7, 11, 13}
	printSlice(s)

	// Slice the slice to give it zero length.
	s = s[:0]
	printSlice(s)

	// Extend its length.
	s = s[:4]
	printSlice(s)

	// Drop its first two values.
	s = s[2:]
	printSlice(s)
}

func printSlice(s []int) {
	fmt.Printf("len=%d cap=%d %v\n", len(s), cap(s), s)
}
```

<!-- fala: A função printSlice exibe comprimento, capacidade e elementos. No início, há seis elementos e capacidade para seis. Ao reduzir o comprimento a zero, a capacidade continua seis. Dá para recuperar quatro elementos, ainda com capacidade seis. Ao descartar os dois primeiros, restam cinco e sete. Agora o comprimento é dois e a capacidade é quatro. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
