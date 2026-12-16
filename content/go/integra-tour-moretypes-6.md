O tipo `[n]T` representa um array de `n` valores do tipo `T`.

Veja a declaração abaixo.

```go
var a [10]int
```

<!-- fala: Depois do nome da variável a, os colchetes contêm o número dez e são seguidos pelo tipo int. -->

A variável `a` é declarada como um array de dez inteiros.

O comprimento de um array faz parte do seu tipo. Por isso, o array não pode ser redimensionado. Pode parecer uma limitação, mas fique tranquilo. Go oferece uma forma prática de trabalhar com arrays.

```go
package main

import "fmt"

func main() {
	var a [2]string
	a[0] = "Hello"
	a[1] = "World"
	fmt.Println(a[0], a[1])
	fmt.Println(a)

	primes := [6]int{2, 3, 5, 7, 11, 13}
	fmt.Println(primes)
}
```

<!-- fala: O primeiro array tem espaço para duas strings. Os índices zero e um recebem Hello e World. O programa mostra os elementos separados e depois o array inteiro, entre colchetes. Em seguida, cria e exibe um array de seis inteiros com os primeiros números primos, dois, três, cinco, sete, onze e treze. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
