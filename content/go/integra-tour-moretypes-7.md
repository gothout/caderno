Um array tem tamanho fixo. Um *slice* oferece uma visão flexível e de tamanho dinâmico dos elementos de um array. Na prática, é muito mais comum usar slices que arrays.

O tipo `[]T` representa um slice de elementos do tipo `T`.

Para formar um slice, você especifica dois índices separados por dois-pontos, um limite inferior e um superior.

```go
a[low : high]
```

<!-- fala: Depois do nome do array, abra os colchetes, indique o limite inferior, os dois-pontos e o limite superior, e feche os colchetes. -->

Isso seleciona um intervalo semiaberto. O elemento no limite inferior entra no slice. O elemento no limite superior fica de fora.

A expressão abaixo cria um slice que inclui os elementos dos índices 1 a 3 de `a`.

```go
a[1:4]
```

<!-- fala: O limite inferior é um e o superior é quatro. Por isso, os índices que entram são um, dois e três. -->

```go
package main

import "fmt"

func main() {
	primes := [6]int{2, 3, 5, 7, 11, 13}

	var s []int = primes[1:4]
	fmt.Println(s)
}
```

<!-- fala: O array de números primos começa com dois no índice zero. O slice começa no índice um e termina antes do índice quatro. O programa imprime três, cinco e sete. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
