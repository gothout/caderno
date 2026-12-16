O caso `default` de um `select` é executado quando nenhum outro caso está pronto.

Use `default` para tentar enviar ou receber um valor sem bloquear a execução.

```go
select {
case i := <-c:
    // use i
default:
    // receiving from c would block
}
```

<!-- fala: Se houver um valor pronto para ser recebido no canal cê, o primeiro caso atribui o valor a i e permite usá-lo. Se a leitura tivesse de esperar, o programa executaria o bloco default imediatamente. -->

```go
package main

import (
	"fmt"
	"time"
)

func main() {
	start := time.Now()
	tick := time.Tick(100 * time.Millisecond)
	boom := time.After(500 * time.Millisecond)
	elapsed := func() time.Duration {
		return time.Since(start).Round(time.Millisecond)
	}
	for {
		select {
		case <-tick:
			fmt.Printf("[%6s] tick.\n", elapsed())
		case <-boom:
			fmt.Printf("[%6s] BOOM!\n", elapsed())
			return
		default:
			fmt.Printf("[%6s]     .\n", elapsed())
			time.Sleep(50 * time.Millisecond)
		}
	}
}
```

<!-- fala: O programa anota o horário de início. Um canal recebe um sinal periódico a cada cem milissegundos. Outro recebe um único sinal depois de quinhentos milissegundos. A função elapsed calcula o tempo decorrido e arredonda para milissegundos. A cada sinal periódico, aparece tick. Se nenhum sinal estiver pronto, aparece um ponto e a função dorme por cinquenta milissegundos. O sinal final imprime boom e encerra o programa. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
