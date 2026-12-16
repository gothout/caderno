Quando você declara uma variável sem especificar o tipo, seja com `:=`, seja com `var` e uma expressão depois do sinal de igual, o Go deduz o tipo pelo valor à direita.

Se o lado direito já tem um tipo, a nova variável fica com esse mesmo tipo.

```go
var i int
j := i // j is an int
```

<!-- fala: I tem tipo int. Ao declarar jota com o valor de i, jota também recebe o tipo int. -->

Se o lado direito contém uma constante numérica sem tipo, a nova variável pode ter tipo `int`, `float64` ou `complex128`, conforme a precisão da constante.

```go
i := 42           // int
f := 3.142        // float64
g := 0.867 + 0.5i // complex128
```

<!-- fala: Quarenta e dois gera um inteiro. Três vírgula cento e quarenta e dois gera um float de sessenta e quatro bits. Zero vírgula oito seis sete mais meio i gera um número complexo de cento e vinte e oito bits. -->

Experimente alterar o valor inicial de `v` no programa e observe como essa mudança afeta o tipo da variável.

```go
package main

import "fmt"

func main() {
	v := 42 // change me!
	fmt.Printf("v is of type %T\n", v)
}
```

<!-- fala: A variável vê recebe quarenta e dois e o marcador de formato com tê maiúsculo mostra o tipo int. Experimente um número com ponto decimal e depois um número complexo. Rode o programa a cada mudança para acompanhar o tipo inferido. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
