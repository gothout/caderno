Um literal de slice se parece com um literal de array escrito sem o comprimento.

Este é um literal de array.

```go
[3]bool{true, true, false}
```

<!-- fala: O três dentro dos colchetes indica um array de três booleanos. Os valores são verdadeiro, verdadeiro e falso. -->

A expressão seguinte cria um array igual ao anterior e, em seguida, constrói um slice que faz referência a ele.

```go
[]bool{true, true, false}
```

<!-- fala: Agora os colchetes estão vazios. A sequência de três valores é a mesma, mas a expressão devolve um slice. -->

```go
package main

import "fmt"

func main() {
	q := []int{2, 3, 5, 7, 11, 13}
	fmt.Println(q)

	r := []bool{true, false, true, true, false, true}
	fmt.Println(r)

	s := []struct {
		i int
		b bool
	}{
		{2, true},
		{3, false},
		{5, true},
		{7, true},
		{11, false},
		{13, true},
	}
	fmt.Println(s)
}
```

<!-- fala: O programa imprime três slices. O primeiro tem os números primos dois, três, cinco, sete, onze e treze. O segundo contém seis valores lógicos, verdadeiro, falso, verdadeiro, verdadeiro, falso e verdadeiro. O terceiro usa structs com um inteiro e um booleano para reunir os valores correspondentes dos dois primeiros slices. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
