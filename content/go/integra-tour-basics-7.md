Em Go, você pode dar nomes aos valores de retorno de uma função. Nesse caso, eles são tratados como variáveis definidas logo no início da função.

Use esses nomes para documentar o significado de cada resultado.

Quando você escreve `return` sem argumentos, a função devolve os valores atuais dos resultados nomeados. Essa forma é conhecida como *naked return*.

Reserve o *naked return* para funções curtas, como a do exemplo. Em funções mais longas, ele pode dificultar a leitura.

```go
package main

import "fmt"

func split(sum int) (x, y int) {
	x = sum * 4 / 9
	y = sum - x
	return
}

func main() {
	fmt.Println(split(17))
}
```

<!-- fala: A função split recebe uma soma e dá aos dois resultados os nomes xis e ípsilon. Com dezessete, ela multiplica por quatro e divide por nove usando divisão inteira. Xis fica com sete. Ípsilon recebe o que falta para chegar a dezessete, ou seja, dez. Um return sozinho devolve sete e dez. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
