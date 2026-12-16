Todo programa em Go é composto de pacotes.

A execução começa no pacote `main`.

Este programa usa os pacotes cujos caminhos de importação são `"fmt"` e `"math/rand"`.

Por convenção, o nome do pacote coincide com o último elemento do caminho de importação. Por exemplo, o pacote `"math/rand"` é formado por arquivos que começam com a declaração `package rand`.

```go
package main

import (
	"fmt"
	"math/rand"
)

func main() {
	fmt.Println("My favorite number is", rand.Intn(10))
}
```

<!-- fala: Na função main, rand ponto Intn recebe dez e sorteia um número inteiro de zero a nove. A função Println do pacote fmt escreve a frase em inglês, meu número favorito é, seguida do número sorteado. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
