Ao criar um slice, você pode omitir o limite superior ou o inferior para usar os valores padrão.

O limite inferior padrão é zero. O superior é o comprimento do slice ou do array a partir do qual você está criando o novo slice.

Considere o array a seguir.

```go
var a [10]int
```

<!-- fala: O array a tem dez posições para inteiros. -->

Para esse array, as expressões abaixo são equivalentes.

```go
a[0:10]
a[:10]
a[0:]
a[:]
```

<!-- fala: Escrever de zero até dez, omitir o zero, omitir o dez ou deixar apenas os dois-pontos entre os colchetes dá o mesmo resultado. Todas as dez posições entram no slice. -->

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

<!-- fala: O exemplo parte dos números dois, três, cinco, sete, onze e treze. A primeira expressão seleciona três, cinco e sete. A segunda vai do começo até antes do índice dois e mostra dois e três. A terceira começa no índice um e vai até o final. A última usa os dois limites padrão e mostra todos os números. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
