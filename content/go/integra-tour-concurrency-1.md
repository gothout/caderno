Uma *goroutine* é uma thread leve gerenciada pelo runtime do Go.

Veja a instrução abaixo.

```go
go f(x, y, z)
```

<!-- fala: A palavra go vem antes da chamada de efe com os argumentos xis, ípsilon e zê. -->

Ela inicia uma nova goroutine para executar a seguinte chamada.

```go
f(x, y, z)
```

<!-- fala: Na nova goroutine, a função efe é executada com os três argumentos. -->

A avaliação de `f`, `x`, `y` e `z` acontece na goroutine atual. A execução de `f` acontece na nova goroutine.

Como as goroutines executam no mesmo espaço de endereços, é preciso sincronizar o acesso à memória compartilhada. O pacote [`sync`](https://go.dev/pkg/sync/) oferece mecanismos básicos úteis. Em Go, há outras opções para sincronização e, por isso, muitas vezes você pode dispensar os recursos desse pacote. Veja a próxima página.

```go
package main

import (
	"fmt"
	"time"
)

func say(s string) {
	for i := 0; i < 5; i++ {
		time.Sleep(100 * time.Millisecond)
		fmt.Println(s)
	}
}

func main() {
	go say("world")
	say("hello")
}
```

<!-- fala: A função say repete cinco vezes uma pausa de cem milissegundos seguida da impressão de uma palavra. A função main inicia uma goroutine para dizer world e chama say com hello na goroutine atual. As duas sequências podem se intercalar. Quando main termina, o programa encerra sem esperar automaticamente que a outra goroutine conclua. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
