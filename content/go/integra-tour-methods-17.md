Uma das interfaces mais comuns é [`Stringer`](https://go.dev/pkg/fmt/#Stringer), definida pelo pacote [`fmt`](https://go.dev/pkg/fmt/).

```go
type Stringer interface {
    String() string
}
```

<!-- fala: A interface Stringer exige o método String. Ele não recebe argumentos e devolve uma string. -->

Um `Stringer` é um tipo capaz de descrever a si mesmo como uma string. O pacote `fmt` e muitos outros procuram essa interface na hora de imprimir valores.

```go
package main

import "fmt"

type Person struct {
	Name string
	Age  int
}

func (p Person) String() string {
	return fmt.Sprintf("%v (%v years)", p.Name, p.Age)
}

func main() {
	a := Person{"Arthur Dent", 42}
	z := Person{"Zaphod Beeblebrox", 9001}
	fmt.Println(a, z)
}
```

<!-- fala: O tipo Person tem um nome e uma idade. O método String usa Sprintf para montar o nome seguido da idade entre parênteses e da palavra inglesa years. Ao receber os dois valores do tipo Person, Println usa o método de cada um. Assim, aparecem Arthur Dent com quarenta e dois anos e Zaphod Beeblebrox com nove mil e um anos. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
