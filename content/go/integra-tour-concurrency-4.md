Quem envia pode chamar `close` para fechar um channel e indicar que não enviará mais valores. Quem recebe pode verificar se o canal foi fechado pedindo um segundo resultado na expressão de recebimento.

```go
v, ok := <-ch
```

<!-- fala: A variável vê recebe o valor do canal e ok recebe um booleano. -->

Depois dessa instrução, `ok` será `false` se o canal estiver fechado e não houver mais valores a receber.

O laço `for i := range c` recebe valores repetidamente até o canal ser fechado e os valores pendentes serem consumidos.

**Observação.** Só quem envia deve fechar o canal. Quem recebe não deve fechá-lo. Enviar um valor depois do fechamento provoca um panic.

**Mais uma observação.** Channels têm um ciclo de uso diferente do de arquivos. Em geral, você pode deixá-los abertos. O fechamento só é necessário quando o receptor precisa saber que não virão mais valores, como no encerramento de um laço com `range`.

```go
package main

import (
	"fmt"
)

func fibonacci(n int, c chan int) {
	x, y := 0, 1
	for i := 0; i < n; i++ {
		c <- x
		x, y = y, x+y
	}
	close(c)
}

func main() {
	c := make(chan int, 10)
	go fibonacci(cap(c), c)
	for i := range c {
		fmt.Println(i)
	}
}
```

<!-- fala: O canal tem capacidade dez. A função Fibonacci recebe esse número, inicia os dois termos em zero e um e envia o termo atual a cada passagem. Depois de dez envios, fecha o canal. Em main, o range imprime zero, um, um, dois, três, cinco, oito, treze, vinte e um e trinta e quatro. O laço termina depois da última leitura. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
