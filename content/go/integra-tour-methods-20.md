Copie a função `Sqrt` do [exercício anterior](https://go.dev/tour/flowcontrol/8) e altere-a para que também devolva um valor do tipo `error`.

Como `Sqrt` não trabalha com números complexos, ela deve devolver um erro diferente de `nil` quando o argumento for negativo.

Crie um tipo novo.

```go
type ErrNegativeSqrt float64
```

<!-- fala: Defina o tipo ErrNegativeSqrt com base em float de sessenta e quatro bits. -->

Para que ele implemente `error`, acrescente o método a seguir.

```go
func (e ErrNegativeSqrt) Error() string
```

<!-- fala: O método Error recebe um valor do novo tipo, chamado e, e devolve uma string. -->

Escreva o método de forma que `ErrNegativeSqrt(-2).Error()` devolva `"cannot Sqrt negative number: -2"`.

**Observação.** Chamar `fmt.Sprint(e)` dentro do próprio método `Error` faz o programa entrar em uma repetição infinita. Para evitar isso, converta `e` primeiro, como em `fmt.Sprint(float64(e))`. Por que essa mudança funciona?

Altere sua função `Sqrt` para devolver um valor do tipo `ErrNegativeSqrt` quando receber um número negativo.

```go
package main

import (
	"fmt"
)

func Sqrt(x float64) (float64, error) {
	return 0, nil
}

func main() {
	fmt.Println(Sqrt(2))
	fmt.Println(Sqrt(-2))
}
```

<!-- fala: A função inicial recebe um número de ponto flutuante e devolve dois resultados, a raiz e um erro. Por enquanto, sempre devolve zero e nil. Em main, os dois testes usam dois e menos dois. Ao implementar o método Error, lembre que Sprint tenta chamar esse método para imprimir o próprio erro. Converter o valor em número interrompe essa sequência. -->

[Abra a página do exercício no Tour de Go](https://go.dev/tour/methods/20) para editar e testar o programa.

## Depois de tentar

O desafio faz parte do aprendizado. Tente resolver o exercício por conta própria antes de consultar a solução a seguir. A equipe do Go revisou este exemplo, e há outras maneiras de resolver o problema.

[Solução de referência em `errors.go`](https://github.com/golang/website/blob/ab22a67e6e471ae7f2d6dbbf77eb336788cb9673/_content/tour/solutions/errors.go)

```go
// Copyright 2012 The Go Authors.  All rights reserved.
// Use of this source code is governed by a BSD-style
// license that can be found in the LICENSE file.

package main

import (
	"fmt"
	"math"
)

type ErrNegativeSqrt float64

func (e ErrNegativeSqrt) Error() string {
	return fmt.Sprintf("Sqrt: negative number %g", e)
}

const delta = 1e-10

func Sqrt(f float64) (float64, error) {
	if f < 0 {
		return 0, ErrNegativeSqrt(f)
	}
	z := f
	for {
		n := z - (z*z-f)/(2*z)
		if math.Abs(n-z) < delta {
			break
		}
		z = n
	}
	return z, nil
}

func main() {
	fmt.Println(Sqrt(2))
	fmt.Println(Sqrt(-2))
}
```

<!-- fala: A solução do repositório usa um marcador de número para formatar o valor negativo. Se a entrada for menor que zero, devolve zero junto com o erro. Para dois, repete o ajuste da raiz até que a diferença fique abaixo de um décimo de bilionésimo e devolve a estimativa com erro nil. Para menos dois, a saída traz zero e a mensagem de erro. -->

**Nota do Caderno.** O exemplo do repositório usa a mensagem `Sqrt: negative number %g`. Para reproduzir a saída pedida no enunciado, use `fmt.Sprintf("cannot Sqrt negative number: %g", float64(e))`. Para aceitar também a entrada zero, trate `f == 0` antes do laço com `return 0, nil`. Assim você evita a divisão de zero por zero na primeira iteração.
