Go tem uma única estrutura de repetição, o laço `for`.

A forma básica de `for` tem três partes separadas por ponto e vírgula.

- A inicialização é executada antes da primeira iteração.
- A expressão da condição é avaliada antes de cada iteração.
- A instrução de atualização é executada no fim de cada iteração.

É comum declarar uma variável na inicialização. As variáveis declaradas ali só ficam visíveis dentro do escopo do `for`.

O laço termina assim que a condição booleana assume o valor `false`.

**Observação.** Em Go, diferentemente de C, Java ou JavaScript, as três partes do `for` ficam sem parênteses ao redor. As chaves `{ }` são sempre obrigatórias.

```go
package main

import "fmt"

func main() {
	sum := 0
	for i := 0; i < 10; i++ {
		sum += i
	}
	fmt.Println(sum)
}
```

<!-- fala: A soma começa em zero. O laço cria um contador i também em zero, testa se ele é menor que dez e acrescenta um ao contador depois de cada passagem. O corpo soma o valor de i ao total. A soma dos números de zero a nove dá quarenta e cinco. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
