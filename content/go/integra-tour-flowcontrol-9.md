Uma instrução `switch` permite escrever de forma mais curta uma sequência de condições `if` e `else`. Ela executa o primeiro `case` cujo valor é igual ao resultado da expressão do `switch`.

O `switch` de Go se parece com o de C, C++, Java, JavaScript e PHP. A diferença é que, por padrão, Go executa apenas o caso escolhido e pula os seguintes. Na prática, o `break` que essas linguagens exigem ao fim de cada caso já está implícito em Go.

Há outra diferença importante. Os casos de um `switch` em Go não precisam ser constantes, e os valores comparados não precisam ser inteiros.

```go
package main

import (
	"fmt"
	"runtime"
)

func main() {
	fmt.Print("Go runs on ")
	switch os := runtime.GOOS; os {
	case "darwin":
		fmt.Println("macOS.")
	case "linux":
		fmt.Println("Linux.")
	default:
		// freebsd, openbsd,
		// plan9, windows...
		fmt.Printf("%s.\n", os)
	}
}
```

<!-- fala: O programa começa a frase dizendo onde o Go está rodando. Na abertura do switch, guarda em ó ésse o nome do sistema obtido do pacote runtime. Para darwin, imprime macOS. Para linux, imprime Linux. Se nenhum caso corresponder, o bloco default imprime o nome que veio do runtime. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
