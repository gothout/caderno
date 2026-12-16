Se você omitir a condição, o laço continua para sempre. Essa é uma forma bem curta de escrever um laço infinito.

```go
package main

func main() {
	for {
	}
}
```

<!-- fala: O corpo de main contém apenas um for seguido de chaves vazias. Nenhuma condição faz o laço terminar. Como o corpo também não imprime nada, você não verá uma saída normal. No Playground, o limite de tempo acaba interrompendo o programa. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
