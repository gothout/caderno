Um tipo implementa uma interface ao implementar os métodos dela. A linguagem dispensa uma declaração explícita dessa intenção. Não existe uma palavra-chave `implements`.

Essa relação implícita separa a definição da interface de sua implementação. A implementação pode aparecer em qualquer pacote, sem que os dois lados precisem combinar nada de antemão.

```go
package main

import "fmt"

type I interface {
	M()
}

type T struct {
	S string
}

// This method means type T implements the interface I,
// but we don't need to explicitly declare that it does so.
func (t T) M() {
	fmt.Println(t.S)
}

func main() {
	var i I = T{"hello"}
	i.M()
}
```

<!-- fala: A interface i exige o método eme, sem argumentos nem resultado. A struct tê guarda uma string no campo ésse. Assim que o tipo tê define eme, ele satisfaz a interface. Em main, a interface recebe uma struct com o texto hello. A chamada ao método imprime essa saudação. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
