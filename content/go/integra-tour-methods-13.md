Uma interface `nil` não guarda valor nem tipo concreto.

Chamar um método em uma interface `nil` causa um erro em tempo de execução. A dupla que representa a interface está sem um tipo que indique qual método **concreto** deve ser chamado.

```go
package main

import "fmt"

type I interface {
	M()
}

func main() {
	var i I
	describe(i)
	i.M()
}

func describe(i I) {
	fmt.Printf("(%v, %T)\n", i, i)
}
```

<!-- fala: O programa declara a variável de interface sem lhe atribuir nada. A função describe mostra nil para o valor e nil para o tipo. Ao chamar eme, o programa entra em panic. Sem um tipo concreto, o Go não tem como escolher uma implementação para executar. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
