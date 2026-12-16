Um **map** permite procurar um valor a partir de uma chave. Se a chave for o nome de uma cidade, por exemplo, você pode guardar as coordenadas correspondentes sem percorrer uma lista a cada busca.

## Criar e preencher

O Tour usa uma struct para guardar duas coordenadas. O tipo de chave aparece entre colchetes. O tipo de valor vem logo depois.

```go
package main

import "fmt"

type Vertex struct {
	Lat, Long float64
}

var m map[string]Vertex

func main() {
	m = make(map[string]Vertex)
	m["Bell Labs"] = Vertex{
		40.68433, -74.39967,
	}
	fmt.Println(m["Bell Labs"])
}
```

A primeira operação `make` é necessária antes de gravar em um map que começou nulo. Outra opção é criar e preencher o map com um literal.

```go
package main

import "fmt"

type Vertex struct {
	Lat, Long float64
}

var m = map[string]Vertex{
	"Bell Labs": Vertex{
		40.68433, -74.39967,
	},
	"Google": Vertex{
		37.42202, -122.08408,
	},
}

func main() {
	fmt.Println(m)
}
```

Quando o tipo de cada entrada já está claro, é possível escrever a forma abreviada.

```go
package main

import "fmt"

type Vertex struct {
	Lat, Long float64
}

var m = map[string]Vertex{
	"Bell Labs": {40.68433, -74.39967},
	"Google":    {37.42202, -122.08408},
}

func main() {
	fmt.Println(m)
}
```

## Distinguir zero de ausência

```go
package main

import "fmt"

func main() {
	m := make(map[string]int)

	m["Answer"] = 42
	fmt.Println("The value:", m["Answer"])

	m["Answer"] = 48
	fmt.Println("The value:", m["Answer"])

	delete(m, "Answer")
	fmt.Println("The value:", m["Answer"])

	v, ok := m["Answer"]
	fmt.Println("The value:", v, "Present?", ok)
}
```

A chave começa com 42 e passa a 48. `delete` remove a entrada. A leitura devolve zero porque o tipo do elemento é `int`. Na última linha, o booleano `ok` informa que a chave não existe.

## Exercício de contagem

Substitua o retorno de demonstração da função `WordCount` por uma tabela que conte as ocorrências de cada palavra.

```go
package main

import (
	"golang.org/x/tour/wc"
)

func WordCount(s string) map[string]int {
	return map[string]int{"x": 1}
}

func main() {
	wc.Test(WordCount)
}
```

Experimente `strings.Fields` para dividir o texto. Depois use `contagem[palavra]++`. A própria leitura de uma chave nova produz o zero necessário ao primeiro incremento.

## Funções como dados

Uma variável pode guardar uma função. Uma função também pode receber outra função como argumento. Observe o parâmetro `fn` do exemplo.

```go
package main

import (
	"fmt"
	"math"
)

func compute(fn func(float64, float64) float64) float64 {
	return fn(3, 4)
}

func main() {
	hypot := func(x, y float64) float64 {
		return math.Sqrt(x*x + y*y)
	}
	fmt.Println(hypot(5, 12))

	fmt.Println(compute(hypot))
	fmt.Println(compute(math.Pow))
}
```

O tipo informa quais argumentos podem ser enviados e que resultado o programa receberá. Essa técnica permite reutilizar o processo de cálculo com operações diferentes.

## Closure e memória entre chamadas

Uma **closure** é uma função que continua enxergando variáveis do lugar onde foi criada. Cada chamada a `adder` abaixo cria uma soma independente.

```go
package main

import "fmt"

func adder() func(int) int {
	sum := 0
	return func(x int) int {
		sum += x
		return sum
	}
}

func main() {
	pos, neg := adder(), adder()
	for i := 0; i < 10; i++ {
		fmt.Println(
			pos(i),
			neg(-2*i),
		)
	}
}
```

## Exercício de Fibonacci

Complete a função que devolve outra função. A cada chamada, queremos o próximo número da sequência 0, 1, 1, 2, 3 e assim por diante.

```go
package main

import "fmt"

// fibonacci is a function that returns
// a function that returns an int.
func fibonacci() func() int {
}

func main() {
	f := fibonacci()
	for i := 0; i < 10; i++ {
		fmt.Println(f())
	}
}
```

Guarde um par de números fora da função interna. Retorne o primeiro e avance o par para o segundo e a soma dos anteriores. Confira as [soluções dos dois exercícios](respostas-tour.md).
