Em Go, um nome é exportado quando começa com letra maiúscula. Por exemplo, `Pizza` é um nome exportado. O mesmo vale para `Pi`, que o pacote `math` exporta.

Já `pizza` e `pi` começam com letra minúscula e ficam restritos ao pacote.

Quando você importa um pacote, só pode fazer referência aos nomes que ele exporta. Os nomes não exportados ficam inacessíveis de fora do pacote.

Execute o código e observe a mensagem de erro.

Para corrigir o problema, troque `math.pi` por `math.Pi` e tente novamente.

```go
package main

import (
	"fmt"
	"math"
)

func main() {
	fmt.Println(math.pi)
}
```

<!-- fala: O programa tenta imprimir a constante pi do pacote math com a inicial minúscula. O compilador não encontra esse nome exportado. Troque o pê minúsculo por um pê maiúsculo e execute de novo. Agora aparece o valor de pi, começando por três vírgula quatorze. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
