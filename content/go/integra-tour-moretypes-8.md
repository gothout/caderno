Um slice apenas descreve um trecho do array que serve de base. Os dados ficam no próprio array.

Quando você altera os elementos de um slice, também modifica os elementos correspondentes do array de base.

Outros slices que compartilham esse array enxergam as mudanças.

```go
package main

import "fmt"

func main() {
	names := [4]string{
		"John",
		"Paul",
		"George",
		"Ringo",
	}
	fmt.Println(names)

	a := names[0:2]
	b := names[1:3]
	fmt.Println(a, b)

	b[0] = "XXX"
	fmt.Println(a, b)
	fmt.Println(names)
}
```

<!-- fala: O array começa com John, Paul, George e Ringo. O slice a contém John e Paul. O slice bê contém Paul e George. Ao substituir o primeiro nome de bê por três letras xis, o programa muda justamente a posição compartilhada. O novo texto aparece no fim de a, no começo de bê e no lugar de Paul no array original. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
