Estes são os tipos básicos de Go.

```go
bool

string

int  int8  int16  int32  int64
uint uint8 uint16 uint32 uint64 uintptr

byte // alias for uint8

rune // alias for int32
     // represents a Unicode code point

float32 float64

complex64 complex128
```

<!-- fala: Bool representa valores lógicos e string representa texto. Há inteiros com sinal, int, e sem sinal, uint. As versões com tamanho expresso no nome usam oito, dezesseis, trinta e dois ou sessenta e quatro bits. Há também uintptr, um inteiro sem sinal capaz de acomodar os bits de um ponteiro. Byte é outro nome para uint de oito bits. Rune é outro nome para int de trinta e dois bits e representa um ponto de código Unicode. Para ponto flutuante, há float de trinta e dois e de sessenta e quatro bits. Os tipos complexos usam sessenta e quatro ou cento e vinte e oito bits. -->

O exemplo mostra variáveis de vários tipos. Mostra também como agrupar declarações de variáveis em blocos, da mesma forma que você agrupa os imports.

Os tipos `int`, `uint` e `uintptr` costumam ter 32 bits em sistemas de 32 bits e 64 bits em sistemas de 64 bits. Quando precisar de um inteiro, use `int`, a menos que tenha um motivo específico para escolher um tipo com tamanho definido ou sem sinal.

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

<!-- fala: O bloco var declara três valores. To Be é um booleano falso. Max Int é um inteiro sem sinal de sessenta e quatro bits com o maior valor possível para esse tipo, dois elevado a sessenta e quatro menos um. A variável zê recebe a raiz quadrada complexa de menos cinco mais doze i, que vale dois mais três i. Cada chamada de Printf mostra o tipo e o valor da variável. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
