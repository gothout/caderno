Se o próprio valor concreto guardado na interface for `nil`, a chamada do método receberá `nil` como receiver.

Em algumas linguagens, isso causaria uma exceção de ponteiro nulo. Em Go, é comum escrever métodos que tratam esse caso de maneira adequada. Veja o método `M` no exemplo.

Repare que, mesmo quando o valor concreto dentro dela é `nil`, a própria interface continua diferente de `nil`.

```go
package main

import "fmt"

type I interface {
	M()
}

type T struct {
	S string
}

func (t *T) M() {
	if t == nil {
		fmt.Println("<nil>")
		return
	}
	fmt.Println(t.S)
}

func main() {
	var i I

	var t *T
	i = t
	describe(i)
	i.M()

	i = &T{"hello"}
	describe(i)
	i.M()
}

func describe(i I) {
	fmt.Printf("(%v, %T)\n", i, i)
}
```

<!-- fala: O programa cria um ponteiro para tê sem inicializá-lo e o atribui à interface. A descrição mostra um valor nil com um tipo concreto conhecido. O método eme testa o receiver, imprime nil e retorna antes de acessar os campos. Depois, um ponteiro válido para a struct com a palavra hello entra na interface. Dessa vez, o método imprime hello. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
