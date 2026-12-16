O código deste exemplo reúne os imports entre parênteses, em uma única declaração `import`. É o que se chama de declaração agrupada.

Você também pode escrever várias declarações `import` separadas, como neste trecho.

```go
import "fmt"
import "math"
```

<!-- fala: Aqui uma linha importa o pacote fmt e a outra importa o pacote math. -->

Mesmo assim, a boa prática em Go é agrupar os imports.

```go
package main

import (
	"fmt"
	"math"
)

func main() {
	fmt.Printf("Now you have %g problems.\n", math.Sqrt(7))
}
```

<!-- fala: O programa coloca os dois caminhos entre os parênteses de um só import. Depois, math ponto Sqrt calcula a raiz quadrada de sete. Printf encaixa esse resultado no lugar do marcador de formato na frase. O número mostrado é aproximadamente dois vírgula sessenta e cinco. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
