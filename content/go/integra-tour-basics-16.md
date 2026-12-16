Constantes numéricas são **valores** de alta precisão.

Uma constante sem tipo assume o tipo exigido pelo contexto em que aparece.

Experimente imprimir também o resultado de `needInt(Big)`.

Um `int` comporta, no máximo, um inteiro de 64 bits. Em algumas plataformas, esse limite é menor.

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

<!-- fala: Big começa com o bit um e desloca esse bit cem posições para a esquerda. Isso dá dois elevado a cem. Small desloca o resultado noventa e nove posições de volta e vale dois. A função que recebe um inteiro multiplica por dez e soma um. Com Small, imprime vinte e um. A função de ponto flutuante multiplica por um décimo. Com Small, dá zero vírgula dois. Com Big, dá cerca de um vírgula vinte e sete vezes dez elevado a vinte e nove. Tente passar Big à função de inteiros para ver o erro de estouro do tipo. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
