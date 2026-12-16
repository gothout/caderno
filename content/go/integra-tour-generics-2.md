Além de funções genéricas, Go oferece tipos genéricos. Um tipo pode receber um parâmetro de tipo, o que é útil, por exemplo, na implementação de estruturas de dados genéricas.

O exemplo mostra a declaração de um tipo simples para uma lista simplesmente encadeada que pode guardar valores de qualquer tipo.

Como exercício, acrescente alguma funcionalidade a essa implementação de lista.

```go
package main

// List represents a singly-linked list that holds
// values of any type.
type List[T any] struct {
	next *List[T]
	val  T
}

func main() {
}
```

<!-- fala: List recebe o parâmetro de tipo tê com a restrição any. Cada nó da lista guarda um valor do tipo escolhido e um ponteiro chamado next para outro nó com o mesmo parâmetro de tipo. A função main está vazia e não gera saída. Uma forma de começar o exercício é criar dois nós, ligá-los e percorrer os valores. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
