Para entender o que se passa internamente, imagine um valor de interface como uma dupla formada por um valor e um tipo concreto.

```go
(value, type)
```

<!-- fala: O primeiro componente é o valor. O segundo identifica seu tipo concreto. -->

O valor de interface guarda um valor de determinado tipo concreto.

Ao chamar um método por meio da interface, o Go executa o método de mesmo nome do tipo concreto armazenado nela.

```go
package main

import (
	"fmt"
	"math"
)

type I interface {
	M()
}

type T struct {
	S string
}

func (t *T) M() {
	fmt.Println(t.S)
}

type F float64

func (f F) M() {
	fmt.Println(f)
}

func main() {
	var i I

	i = &T{"Hello"}
	describe(i)
	i.M()

	i = F(math.Pi)
	describe(i)
	i.M()
}

func describe(i I) {
	fmt.Printf("(%v, %T)\n", i, i)
}
```

<!-- fala: O método eme está definido no ponteiro para a struct tê e também no tipo numérico efe. A função describe mostra o valor e o tipo guardados na interface. Primeiro ela exibe um ponteiro para tê com a saudação Hello. O método imprime o texto. Depois a interface recebe pi convertido para o tipo efe. Agora o mesmo nome de método imprime o número. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
