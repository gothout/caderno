Uma **interface** descreve o comportamento de que uma função precisa. Se dois tipos oferecem um método `Abs() float64`, uma função pode calcular a distância usando o contrato sem conhecer a forma interna de cada tipo.

## Implementação implícita

O primeiro exemplo do Tour contém um erro proposital. Procure as linhas que atribuem um valor a `a` e compare os receivers dos dois métodos `Abs`.

```go
package main

import (
	"fmt"
	"math"
)

type Abser interface {
	Abs() float64
}

func main() {
	var a Abser
	f := MyFloat(-math.Sqrt2)
	v := Vertex{3, 4}

	a = f  // a MyFloat implements Abser
	a = &v // a *Vertex implements Abser

	// In the following line, v is a Vertex (not *Vertex)
	// and does NOT implement Abser.
	a = v

	fmt.Println(a.Abs())
}

type MyFloat float64

func (f MyFloat) Abs() float64 {
	if f < 0 {
		return float64(-f)
	}
	return float64(f)
}

type Vertex struct {
	X, Y float64
}

func (v *Vertex) Abs() float64 {
	return math.Sqrt(v.X*v.X + v.Y*v.Y)
}
```

`MyFloat` oferece o método no próprio valor. Para `Vertex`, o receiver é `*Vertex`. A atribuição `a = &v` funciona. A linha `a = v` falha porque o valor, sozinho, não satisfaz esse contrato. Comente apenas essa última atribuição e rode de novo.

Não é preciso declarar uma lista de interfaces implementadas. O compilador compara os métodos.

```go
package main

import "fmt"

type I interface {
	M()
}

type T struct {
	S string
}

// This method means type T implements the interface I,
// but we don't need to explicitly declare that it does so.
func (t T) M() {
	fmt.Println(t.S)
}

func main() {
	var i I = T{"hello"}
	i.M()
}
```

## O que existe dentro da interface

Imagine dois dados juntos. Um indica o tipo concreto. O outro guarda o valor. No próximo exemplo, o contrato continua igual enquanto o valor passa de um ponteiro para um número.

```go
package main

import (
	"fmt"
	"math"
)

type I interface {
	M()
}

type T struct {
	S string
}

func (t *T) M() {
	fmt.Println(t.S)
}

type F float64

func (f F) M() {
	fmt.Println(f)
}

func main() {
	var i I

	i = &T{"Hello"}
	describe(i)
	i.M()

	i = F(math.Pi)
	describe(i)
	i.M()
}

func describe(i I) {
	fmt.Printf("(%v, %T)\n", i, i)
}
```

Um ponteiro `nil` pode estar dentro de uma interface com tipo dinâmico conhecido. O método recebe o ponteiro e pode tratá-lo sem acessar campos.

```go
package main

import "fmt"

type I interface {
	M()
}

type T struct {
	S string
}

func (t *T) M() {
	if t == nil {
		fmt.Println("<nil>")
		return
	}
	fmt.Println(t.S)
}

func main() {
	var i I

	var t *T
	i = t
	describe(i)
	i.M()

	i = &T{"hello"}
	describe(i)
	i.M()
}

func describe(i I) {
	fmt.Printf("(%v, %T)\n", i, i)
}
```

Já uma interface inteiramente nula não contém tipo dinâmico. A chamada do próximo exemplo causa `panic` de propósito porque não há método concreto que possa ser chamado.

```go
package main

import "fmt"

type I interface {
	M()
}

func main() {
	var i I
	describe(i)
	i.M()
}

func describe(i I) {
	fmt.Printf("(%v, %T)\n", i, i)
}
```

## Any e type assertion

`interface{}`, também escrita como `any`, não exige método algum. Ela aceita valores de tipos diferentes.

```go
package main

import "fmt"

func main() {
	var i interface{}
	describe(i)

	i = 42
	describe(i)

	i = "hello"
	describe(i)
}

func describe(i interface{}) {
	fmt.Printf("(%v, %T)\n", i, i)
}
```

Uma **type assertion** pergunta se o conteúdo tem o tipo solicitado. O exemplo abaixo termina em `panic` para demonstrar o risco de exigir um tipo sem conferir. Rode de novo omitindo a última atribuição.

```go
package main

import "fmt"

func main() {
	var i interface{} = "hello"

	s := i.(string)
	fmt.Println(s)

	s, ok := i.(string)
	fmt.Println(s, ok)

	f, ok := i.(float64)
	fmt.Println(f, ok)

	f = i.(float64) // panic
	fmt.Println(f)
}
```

O formato com `ok` oferece uma saída controlada para o caso em que a resposta é negativa.

## Type switch

Para tratar várias alternativas, use um **type switch**, uma escolha orientada pelo tipo dinâmico.

```go
package main

import "fmt"

func do(i interface{}) {
	switch v := i.(type) {
	case int:
		fmt.Printf("Twice %v is %v\n", v, v*2)
	case string:
		fmt.Printf("%q is %v bytes long\n", v, len(v))
	default:
		fmt.Printf("I don't know about type %T!\n", v)
	}
}

func main() {
	do(21)
	do("hello")
	do(true)
}
```

## Desafio

Acrescente `case bool:` com `fmt.Println(!v)`. Qual é a última saída? O programa envia `true` para `do`. O novo caso reconhece o booleano e imprime `false`.
