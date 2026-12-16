A declaração de uma constante segue a mesma forma que a de uma variável, com a palavra-chave `const`.

Constantes podem representar caracteres, strings, valores booleanos ou valores numéricos.

Você não pode declarar constantes com a sintaxe `:=`.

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

<!-- fala: No nível do pacote, a constante pi vale três vírgula quatorze. Dentro de main, World guarda a palavra mundo em chinês. O programa mostra uma saudação com World e uma mensagem sobre o dia do pi. Por último, imprime a pergunta se Go manda bem e o valor verdadeiro da constante Truth. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
