Uma variável combina um nome, um tipo e um valor atual. O tipo informa o que pode ser armazenado e quais operações fazem sentido. O mesmo símbolo `+` soma dois inteiros e também junta duas strings.

## Criar uma variável

A palavra `var` permite declarar um ou vários nomes. Variáveis no nível do pacote podem ser usadas nas funções daquele pacote. Uma variável local só fica disponível a partir de sua declaração no bloco.

```go
package main

import "fmt"

var c, python, java bool

func main() {
	var i int
	fmt.Println(i, c, python, java)
}
```

Sem valor inicial, cada tipo recebe seu **zero value**, o valor inicial definido pela linguagem. Os booleanos começam em falso e os inteiros em zero.

Quando há um valor inicial, o compilador muitas vezes consegue descobrir o tipo. Esse recurso se chama **type inference**.

```go
package main

import "fmt"

var i, j int = 1, 2

func main() {
	var c, python, java = true, false, "no!"
	fmt.Println(i, j, c, python, java)
}
```

Dentro das funções também há a declaração curta `:=`. Use `=` quando quiser substituir o valor de uma variável já existente.

```go
package main

import "fmt"

func main() {
	var i, j int = 1, 2
	k := 3
	c, python, java := true, false, "no!"

	fmt.Println(i, j, k, c, python, java)
}
```

## Escolher um tipo

`bool` guarda verdadeiro ou falso. `string` guarda texto em uma sequência de bytes. `int` é a escolha comum para contagens. As variantes `int8`, `int16`, `int32` e `int64` fixam a quantidade de bits. Os nomes com `uint` representam inteiros sem sinal.

`byte` é outro nome para `uint8`. `rune` é outro nome para `int32` e pode representar um elemento do Unicode. `float32` e `float64` guardam números de ponto flutuante. `complex64` e `complex128` combinam uma parte real e outra imaginária.

```go
package main

import (
	"fmt"
	"math/cmplx"
)

var (
	ToBe   bool       = false
	MaxInt uint64     = 1<<64 - 1
	z      complex128 = cmplx.Sqrt(-5 + 12i)
)

func main() {
	fmt.Printf("Type: %T Value: %v\n", ToBe, ToBe)
	fmt.Printf("Type: %T Value: %v\n", MaxInt, MaxInt)
	fmt.Printf("Type: %T Value: %v\n", z, z)
}
```

O trecho usa `%T` para mostrar o tipo e `%v` para mostrar o valor. Rode o próximo exemplo e confira a string vazia entre aspas.

```go
package main

import "fmt"

func main() {
	var i int
	var f float64
	var b bool
	var s string
	fmt.Printf("%v %v %v %q\n", i, f, b, s)
}
```

## Conversão explícita

A operação `float64(i)` cria um valor de outro tipo. O Go exige a conversão explícita entre diferentes tipos numéricos. Experimente remover uma conversão e leia a mensagem do compilador.

```go
package main

import (
	"fmt"
	"math"
)

func main() {
	var x, y int = 3, 4
	var f float64 = math.Sqrt(float64(x*x + y*y))
	var z uint = uint(f)
	fmt.Println(x, y, z)
}
```

No exemplo abaixo, mude a expressão do lado direito de `:=` para `3.14` e depois para `"leitura"`. Veja como o tipo acompanha a expressão.

```go
package main

import "fmt"

func main() {
	v := 42 // change me!
	fmt.Printf("v is of type %T\n", v)
}
```

## Constantes e precisão

`const` identifica um valor conhecido durante a compilação.

```go
package main

import "fmt"

const Pi = 3.14

func main() {
	const World = "世界"
	fmt.Println("Hello", World)
	fmt.Println("Happy", Pi, "Day")

	const Truth = true
	fmt.Println("Go rules?", Truth)
}
```

Uma constante numérica ainda sem tipo fixado pode representar uma conta intermediária muito grande. No exercício, dois deslocamentos de bits transformam `Big` em `Small`.

```go
package main

import "fmt"

const (
	// Create a huge number by shifting a 1 bit left 100 places.
	// In other words, the binary number that is 1 followed by 100 zeroes.
	Big = 1 << 100
	// Shift it right again 99 places, so we end up with 1<<1, or 2.
	Small = Big >> 99
)

func needInt(x int) int { return x*10 + 1 }
func needFloat(x float64) float64 {
	return x * 0.1
}

func main() {
	fmt.Println(needInt(Small))
	fmt.Println(needFloat(Small))
	fmt.Println(needFloat(Big))
}
```

## Exercício com solução

O que acontece se acrescentar `fmt.Println(needInt(Big))`? A constante representa dois elevado a cem. Ela não cabe em um `int` das arquiteturas usuais. O erro aparece ao compilar. A chamada com `Small` funciona porque o valor final é dois e a função devolve 21.
