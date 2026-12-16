Um **slice** permite trabalhar com uma parte de um array. Ele indica onde a parte começa, quantos elementos estão visíveis e até onde é possível estendê-la dentro do armazenamento disponível.

## Escolher uma região

```go
package main

import "fmt"

func main() {
	primes := [6]int{2, 3, 5, 7, 11, 13}

	var s []int = primes[1:4]
	fmt.Println(s)
}
```

O recorte `primes[1:4]` começa no segundo número e para antes da posição quatro. O resultado contém 3, 5 e 7.

Dois slices podem alcançar a mesma posição. Observe a mudança do nome na segunda posição do array original.

```go
package main

import "fmt"

func main() {
	names := [4]string{
		"John",
		"Paul",
		"George",
		"Ringo",
	}
	fmt.Println(names)

	a := names[0:2]
	b := names[1:3]
	fmt.Println(a, b)

	b[0] = "XXX"
	fmt.Println(a, b)
	fmt.Println(names)
}
```

`a[1]` e `b[0]` apontam para o mesmo elemento. A escrita em `b` aparece também em `a` e em `names`.

## Valores iniciais e limites padrão

Um **slice literal** pode listar os elementos diretamente. O compilador providencia o array que os guarda.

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

Sem o primeiro limite, o recorte começa em zero. Sem o segundo, ele usa o comprimento atual. Na expressão `s[:]` os dois limites ficam implícitos.

```go
package main

import "fmt"

func main() {
	s := []int{2, 3, 5, 7, 11, 13}

	fmt.Println(s[1:4])

	fmt.Println(s[:2])

	fmt.Println(s[1:])

	fmt.Println(s[:])
}
```

## Comprimento e capacidade

`len` informa quantos elementos estão visíveis. `cap` informa quantas posições do array estão disponíveis a partir do início do slice.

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

No início há seis posições. O recorte `s[:0]` deixa o comprimento zero e mantém a capacidade seis. Depois de voltar a quatro itens e pular dois com `s[2:]`, restam dois visíveis e capacidade quatro.

Um slice nulo também tem comprimento zero, mas nenhuma capacidade reservada.

```go
package main

import "fmt"

func main() {
	var s []int
	fmt.Println(s, len(s), cap(s))
	if s == nil {
		fmt.Println("nil!")
	}
}
```

## Make e slices dentro de slices

A função `make` inicializa um slice. Com três argumentos, o segundo define o comprimento e o terceiro define a capacidade.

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

Uma tabela pode ser modelada como um slice de linhas. Cada linha tem seu próprio comprimento. O exemplo desenha um tabuleiro e altera posições com dois índices.

```go
package main

import (
	"fmt"
	"strings"
)

func main() {
	// Create a tic-tac-toe board.
	board := [][]string{
		[]string{"_", "_", "_"},
		[]string{"_", "_", "_"},
		[]string{"_", "_", "_"},
	}

	// The players take turns.
	board[0][0] = "X"
	board[2][2] = "O"
	board[1][2] = "X"
	board[1][0] = "O"
	board[0][2] = "X"

	for i := 0; i < len(board); i++ {
		fmt.Printf("%s\n", strings.Join(board[i], " "))
	}
}
```

## Crescimento com append

`append` devolve o slice atualizado. Se houver espaço, o array pode ser reutilizado. Se faltar, a operação cria outro armazenamento e copia os elementos. O fator de crescimento é uma decisão da implementação.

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

## Percorrer com range

O primeiro retorno de `range` é a posição. O segundo é uma cópia do elemento. Para alterar os números da coleção, use o índice para escrever em `s[i]`.

```go
package main

import "fmt"

var pow = []int{1, 2, 4, 8, 16, 32, 64, 128}

func main() {
	for i, v := range pow {
		fmt.Printf("2**%d = %d\n", i, v)
	}
}
```

Descarte o índice com `_` se só quiser o valor. Para usar apenas a posição, omita o segundo nome.

```go
package main

import "fmt"

func main() {
	pow := make([]int, 10)
	for i := range pow {
		pow[i] = 1 << uint(i) // == 2**i
	}
	for _, value := range pow {
		fmt.Printf("%d\n", value)
	}
}
```

## Exercício de imagem

O Tour fornece o seguinte arquivo incompleto. A função precisa criar `dy` linhas com `dx` números de tipo `uint8` em cada uma. Cada número controla um pixel.

```go
package main

import "golang.org/x/tour/pic"

func Pic(dx, dy int) [][]uint8 {
}

func main() {
	pic.Show(Pic)
}
```

Comece preenchendo a posição `[y][x]` com `uint8(x ^ y)`. Teste no [exercício interativo](https://go.dev/tour/moretypes/18) para visualizar a imagem. A [solução comentada](respostas-tour.md) mostra como reservar cada linha.
