Imagine procurar o número 15 em uma lista de inteiros e depois a palavra hello em uma lista de strings. O tipo dos dados mudou. A regra de percorrer a lista e devolver a primeira posição correspondente continua igual.

## Um parâmetro que representa o tipo

**Generics** permitem declarar código que aceita diferentes tipos mantendo a verificação feita pelo compilador. O nome `T` entre colchetes representa um tipo escolhido para aquela utilização.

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

A **constraint** é a restrição que define quais tipos podem ocupar o lugar de `T`. Aqui usamos `comparable` porque o código precisa de `==`. Essa exigência aparece na primeira linha da função, antes mesmo dos parâmetros que recebem os valores.

Na primeira chamada, `T` é `int` e o valor 15 aparece no índice dois. Na segunda, `T` é `string`. A palavra procurada não está na lista e a função devolve menos um.

## Escolha a restrição pela operação

Se uma função apenas guarda e devolve o argumento, `any` pode ser suficiente. Para comparar dois valores por igualdade, `comparable` exprime a operação necessária. Para ordenar números, precisamos permitir também o operador `<`. Nem todo valor comparável tem uma ordem.

## Um tipo genérico

O segundo exemplo representa uma **linked list**, uma lista formada por elementos ligados por ponteiros.

```go
package main

// List represents a singly-linked list that holds
// values of any type.
type List[T any] struct {
	next *List[T]
	val  T
}

func main() {
}
```

O campo `val` guarda um elemento de tipo `T`. O campo `next` aponta para outro elemento da mesma lista. O último elemento tem `next == nil`.

## Exercício com solução

Acrescente um método que conte os nós sem alterar a lista.

```go
func (l *List[T]) Tamanho() int {
    n := 0
    for atual := l; atual != nil; atual = atual.next {
        n++
    }
    return n
}
```

Um ponteiro nulo representa a lista vazia e devolve zero. Esse laço pressupõe uma lista sem ciclos. A página de [soluções](respostas-tour.md) propõe uma segunda operação que extrai os valores em um slice.
