Também é possível declarar um método em um tipo que não seja uma struct.

Neste exemplo, o tipo numérico `MyFloat` tem um método chamado `Abs`.

Você só pode declarar um método quando o tipo que serve de base para o receiver é definido no mesmo pacote do método. Tipos definidos em outros pacotes ficam de fora. Essa restrição também abrange os tipos predefinidos, como `int`.

```go
package main

import (
	"fmt"
	"math"
)

type MyFloat float64

func (f MyFloat) Abs() float64 {
	if f < 0 {
		return float64(-f)
	}
	return float64(f)
}

func main() {
	f := MyFloat(-math.Sqrt2)
	fmt.Println(f.Abs())
}
```

<!-- fala: O exemplo define MyFloat com base em float de sessenta e quatro bits. O método Abs verifica se o número é negativo. Se for, inverte o sinal. Nos dois caminhos, converte o resultado para float de sessenta e quatro bits. A função main usa o negativo da raiz de dois e obtém a raiz positiva, aproximadamente um vírgula quarenta e um. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
