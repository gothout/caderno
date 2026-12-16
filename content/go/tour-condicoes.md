Para repetir uma ação em Go, comece pela condição que encerra o trabalho. Um laço que soma os números de zero a nove precisa saber em que número começa, até onde vai e como avança.

## Três maneiras de usar for

```go
package main

import "fmt"

func main() {
	sum := 0
	for i := 0; i < 10; i++ {
		sum += i
	}
	fmt.Println(sum)
}
```

O primeiro trecho cria o índice. A condição é conferida antes de cada entrada no corpo. O incremento acontece ao fim da volta. A soma esperada é 45.

A preparação e o passo final são opcionais. Observe como os dois exemplos seguintes fazem a mesma conta de duplicação.

```go
package main

import "fmt"

func main() {
	sum := 1
	for ; sum < 1000; {
		sum += sum
	}
	fmt.Println(sum)
}
```

```go
package main

import "fmt"

func main() {
	sum := 1
	for sum < 1000 {
		sum += sum
	}
	fmt.Println(sum)
}
```

Quando o valor chega a 1024, a condição deixa de valer. A última forma é a equivalente em Go ao `while` de outras linguagens.

Se não houver condição, o laço continua até um desvio ou o fim do processo. Leia o próximo exemplo sem executá-lo. Para sair de um processo de terminal iniciado por engano, use Ctrl+C.

```go
package main

func main() {
	for {
	}
}
```

## If e decisões

O `if` seleciona um bloco quando a expressão é verdadeira. As chaves delimitam o que será executado. A função abaixo trata negativos antes de chamar a raiz da biblioteca.

```go
package main

import (
	"fmt"
	"math"
)

func sqrt(x float64) string {
	if x < 0 {
		return sqrt(-x) + "i"
	}
	return fmt.Sprint(math.Sqrt(x))
}

func main() {
	fmt.Println(sqrt(2), sqrt(-4))
}
```

A condição pode vir depois de uma declaração curta. No exemplo de potência, `v` só existe dentro da estrutura de decisão.

```go
package main

import (
	"fmt"
	"math"
)

func pow(x, n, lim float64) float64 {
	if v := math.Pow(x, n); v < lim {
		return v
	}
	return lim
}

func main() {
	fmt.Println(
		pow(3, 2, 10),
		pow(3, 3, 20),
	)
}
```

O bloco `else` também enxerga `v`. Observe o que acontece quando o cálculo alcança ou ultrapassa o limite.

```go
package main

import (
	"fmt"
	"math"
)

func pow(x, n, lim float64) float64 {
	if v := math.Pow(x, n); v < lim {
		return v
	} else {
		fmt.Printf("%g >= %g\n", v, lim)
	}
	// can't use v here, though
	return lim
}

func main() {
	fmt.Println(
		pow(3, 2, 10),
		pow(3, 3, 20),
	)
}
```

## Exercício do Tour

Complete a função `Sqrt`. O arquivo abaixo é o ponto de partida e ainda não compila.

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

Comece com `z := 1.0` e repita dez vezes a atualização `z -= (z*z - x) / (2*z)`. Se a estimativa ao quadrado for maior que o alvo, o ajuste reduz a estimativa. Faça o teste com dois e compare com `math.Sqrt(2)`.

Quando conseguir a aproximação, trate zero antes de dividir e tente parar quando a mudança entre duas tentativas ficar pequena. Confira a [solução comentada](respostas-tour.md).
