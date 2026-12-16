Você pode criar slices com a função embutida `make`. É assim que se trabalha com arrays de tamanho definido em tempo de execução.

A função `make` aloca um array preenchido com os valores zero e devolve um slice que faz referência a ele.

```go
a := make([]int, 5)  // len(a)=5
```

<!-- fala: O tipo é slice de inteiros. Com cinco como segundo argumento, o slice a começa com cinco elementos de valor zero. -->

Para especificar a capacidade, passe um terceiro argumento a `make`.

```go
b := make([]int, 0, 5) // len(b)=0, cap(b)=5

b = b[:cap(b)] // len(b)=5, cap(b)=5
b = b[1:]      // len(b)=4, cap(b)=4
```

<!-- fala: O slice bê começa com comprimento zero e capacidade cinco. Ao estendê-lo até a capacidade, o comprimento passa a cinco. Ao retirar o primeiro elemento, tanto o comprimento quanto a capacidade passam a quatro. -->

```go
package main

import "fmt"

func main() {
	a := make([]int, 5)
	printSlice("a", a)

	b := make([]int, 0, 5)
	printSlice("b", b)

	c := b[:2]
	printSlice("c", c)

	d := c[2:5]
	printSlice("d", d)
}

func printSlice(s string, x []int) {
	fmt.Printf("%s len=%d cap=%d %v\n",
		s, len(x), cap(x), x)
}
```

<!-- fala: O programa exibe o nome, o comprimento, a capacidade e os elementos de quatro slices. A tem cinco elementos e capacidade cinco. Bê começa vazio e pode crescer até cinco. Cê usa as duas primeiras posições de bê e mantém capacidade cinco. Dê vai do índice dois ao limite cinco de cê. Há três posições disponíveis, todas preenchidas com zero. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
