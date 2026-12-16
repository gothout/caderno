É possível acessar os campos de uma struct por meio de um ponteiro para ela.

Se temos um ponteiro `p` para uma struct e queremos acessar o campo `X`, podemos escrever `(*p).X`. Como essa notação é trabalhosa, Go permite escrever apenas `p.X` e deixar a desreferenciação implícita.

```go
package main

import "fmt"

type Vertex struct {
	X int
	Y int
}

func main() {
	v := Vertex{1, 2}
	p := &v
	p.X = 1e9
	fmt.Println(v)
}
```

<!-- fala: O vértice vê tem as coordenadas um e dois. Pê recebe o endereço de vê. Ao atribuir um bilhão a pê ponto xis, o programa altera a struct original. Quando imprimimos vê, os campos mostram um bilhão e dois, nessa ordem. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
