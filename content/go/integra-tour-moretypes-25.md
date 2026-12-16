Funções em Go podem ser *closures*. Uma closure é um valor de função que faz referência a variáveis definidas fora do corpo da função. Ela pode ler e alterar essas variáveis. Nesse sentido, a função fica “ligada” a elas.

Por exemplo, `adder` devolve uma closure. Cada closure está ligada à sua própria variável `sum`.

```go
package main

import "fmt"

func adder() func(int) int {
	sum := 0
	return func(x int) int {
		sum += x
		return sum
	}
}

func main() {
	pos, neg := adder(), adder()
	for i := 0; i < 10; i++ {
		fmt.Println(
			pos(i),
			neg(-2*i),
		)
	}
}
```

<!-- fala: A cada chamada de adder, uma nova soma começa em zero. A função devolvida recebe um inteiro, soma esse número ao total guardado e devolve o resultado. Main cria dois acumuladores. Um soma os números de zero a nove e o outro soma o dobro de cada número com o sinal trocado. As somas evoluem separadamente e terminam em quarenta e cinco e menos noventa. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
