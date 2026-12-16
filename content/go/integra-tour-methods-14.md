Uma interface que especifica zero métodos é chamada de *interface vazia*.

```go
interface{}
```

<!-- fala: A sintaxe é a palavra interface seguida de um par de chaves vazias. -->

Uma interface vazia pode guardar valores de qualquer tipo. Afinal, todo tipo implementa pelo menos zero métodos.

O nome `any` é um alias de `interface{}`. As duas formas são completamente equivalentes.

Interfaces vazias aparecem em códigos que lidam com valores de tipo desconhecido. Por exemplo, `fmt.Print` aceita qualquer quantidade de argumentos do tipo `any`.

```go
package main

import "fmt"

func main() {
	var i interface{}
	describe(i)

	i = 42
	describe(i)

	i = "hello"
	describe(i)
}

func describe(i interface{}) {
	fmt.Printf("(%v, %T)\n", i, i)
}
```

<!-- fala: A função describe recebe uma interface vazia e imprime o valor e o tipo. No começo, ambos aparecem como nil. Em seguida, a variável recebe quarenta e dois e a função identifica um int. Por último, a mesma variável recebe a palavra hello e a função identifica uma string. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
