Vamos experimentar com funções e laços implementando uma função de raiz quadrada. Dado um número `x`, queremos encontrar um número `z` tal que `z²` seja o mais próximo possível de `x`.

Em geral, o computador calcula a raiz quadrada de `x` com um laço. Escolhemos uma estimativa inicial `z` e ajustamos esse valor de acordo com a proximidade entre `z²` e `x`. Assim obtemos uma estimativa melhor.

```go
z -= (z*z - x) / (2*z)
```

<!-- fala: Calcule o quadrado de zê menos xis. Divida essa diferença por duas vezes zê. Subtraia o resultado da estimativa atual e guarde o novo valor em zê. -->

Ao repetir o ajuste, chegamos cada vez mais perto da raiz quadrada, até alcançar a melhor aproximação possível.

Implemente esse cálculo na função `Sqrt` fornecida. Uma boa estimativa inicial para `z` é 1, qualquer que seja a entrada. Comece repetindo a conta dez vezes e imprima cada valor de `z` ao longo do caminho. Experimente vários valores de `x`, como 1, 2, 3 e assim por diante. Veja quanto você se aproxima da resposta e com que rapidez a estimativa melhora.

**Dica.** Para declarar e inicializar um valor de ponto flutuante, escreva o número com ponto decimal ou faça uma conversão. Escolha uma das formas a seguir.

```go
z := 1.0
z := float64(1)
```

<!-- fala: Você pode declarar zê com um ponto zero, escrito com o ponto decimal da linguagem. Ou converter o inteiro um para float de sessenta e quatro bits. As duas linhas são alternativas. -->

Agora mude a condição do laço para parar quando o valor deixar de mudar ou variar muito pouco. Veja se isso exige mais ou menos de dez iterações. Experimente outras estimativas iniciais para `z`, como `x` ou `x/2`. Quanto os resultados da sua função se aproximam dos de [math.Sqrt](https://go.dev/pkg/math/#Sqrt), da biblioteca padrão?

**Para entender o algoritmo.** Na fórmula, `z² − x` mede a diferença entre o quadrado de `z` e o alvo, `x`. Dividimos essa diferença por `2z`, a derivada de `z²`, para ajustar o tamanho da correção à velocidade com que o quadrado varia. Essa estratégia geral é o [método de Newton](https://en.wikipedia.org/wiki/Newton%27s_method). Ela funciona bem para muitas funções e especialmente bem para a raiz quadrada.

```go
package main

import (
	"fmt"
)

func Sqrt(x float64) float64 {
}

func main() {
	fmt.Println(Sqrt(2))
}
```

<!-- fala: O programa fornece a assinatura de Sqrt, que recebe e devolve um número de ponto flutuante de sessenta e quatro bits. O corpo ainda está vazio. Complete a função e devolva a última estimativa. A função main já pede para calcular e imprimir a raiz de dois. -->

[Abra a página do exercício no Tour de Go](https://go.dev/tour/flowcontrol/8) para editar e testar o programa.

## Depois de tentar

O desafio faz parte do aprendizado. Tente resolver o exercício por conta própria antes de consultar a solução a seguir. A equipe do Go revisou este exemplo, e há outras maneiras de resolver o problema.

[Solução de referência em `loops.go`](https://github.com/golang/website/blob/ab22a67e6e471ae7f2d6dbbf77eb336788cb9673/_content/tour/solutions/loops.go)

```go
// Copyright 2012 The Go Authors.  All rights reserved.
// Use of this source code is governed by a BSD-style
// license that can be found in the LICENSE file.

package main

import (
	"fmt"
	"math"
)

const delta = 1e-6

func Sqrt(x float64) float64 {
	z := x
	n := 0.0
	for math.Abs(n-z) > delta {
		n, z = z, z-(z*z-x)/(2*z)
	}
	return z
}

func main() {
	const x = 2
	mine, theirs := Sqrt(x), math.Sqrt(x)
	fmt.Println(mine, theirs, mine-theirs)
}
```

<!-- fala: Na solução, delta vale um milionésimo. Zê começa em xis e a estimativa anterior, chamada ene, começa em zero. Enquanto a diferença absoluta entre elas passar de delta, uma atribuição simultânea guarda a estimativa anterior e atualiza zê pelo método de Newton. Para a entrada dois, o programa mostra o resultado calculado, o da biblioteca padrão e a diferença entre eles. -->
