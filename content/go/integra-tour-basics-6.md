Uma função pode devolver qualquer quantidade de resultados.

A função `swap` devolve duas strings.

```go
package main

import "fmt"

func swap(x, y string) (string, string) {
	return y, x
}

func main() {
	a, b := swap("hello", "world")
	fmt.Println(a, b)
}
```

<!-- fala: A assinatura de swap reúne os dois tipos de retorno entre parênteses. Ela recebe duas strings e devolve a segunda antes da primeira. Ao passar hello e world, a variável a recebe world e a variável bê recebe hello. Println mostra as duas nessa nova ordem. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
