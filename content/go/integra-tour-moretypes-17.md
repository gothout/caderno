Para ignorar o índice ou o valor, atribua o que não vai usar a `_`.

```go
for i, _ := range pow
for _, value := range pow
```

<!-- fala: Na primeira forma, o índice vai para i e o sublinhado descarta o valor. Na segunda, o sublinhado descarta o índice e a variável value guarda o valor. -->

Se só precisa do índice, pode omitir a segunda variável.

```go
for i := range pow
```

<!-- fala: Aqui só i aparece antes do operador de declaração curta. A cada passagem, ele recebe um índice do slice. -->

```go
package main

import "fmt"

func main() {
	pow := make([]int, 10)
	for i := range pow {
		pow[i] = 1 << uint(i) // == 2**i
	}
	for _, value := range pow {
		fmt.Printf("%d\n", value)
	}
}
```

<!-- fala: O programa cria um slice com dez posições. O primeiro laço usa apenas o índice para deslocar o bit um para a esquerda e calcular cada potência de dois. O segundo descarta o índice e imprime só o valor. A sequência vai de um até quinhentos e doze. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
