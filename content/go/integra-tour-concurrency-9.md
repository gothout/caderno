Vimos que os channels funcionam muito bem para a comunicação entre goroutines.

Mas e se elas não precisarem trocar mensagens? E se quisermos apenas garantir que uma variável seja acessada por uma única goroutine de cada vez, evitando conflitos?

Esse conceito é chamado de *exclusão mútua*. O nome convencional da estrutura de dados que o oferece é *mutex*.

Na biblioteca padrão do Go, [`sync.Mutex`](https://go.dev/pkg/sync/#Mutex) oferece exclusão mútua por meio de dois métodos.

- `Lock`
- `Unlock`

Para executar um bloco de código com exclusão mútua, podemos chamar `Lock` antes dele e `Unlock` depois. Veja o método `Inc`.

Também podemos usar `defer` para garantir a liberação do mutex, como faz o método `Value`.

```go
package main

import (
	"fmt"
	"sync"
	"time"
)

// SafeCounter is safe to use concurrently.
type SafeCounter struct {
	mu sync.Mutex
	v  map[string]int
}

// Inc increments the counter for the given key.
func (c *SafeCounter) Inc(key string) {
	c.mu.Lock()
	// Lock so only one goroutine at a time can access the map c.v.
	c.v[key]++
	c.mu.Unlock()
}

// Value returns the current value of the counter for the given key.
func (c *SafeCounter) Value(key string) int {
	c.mu.Lock()
	// Lock so only one goroutine at a time can access the map c.v.
	defer c.mu.Unlock()
	return c.v[key]
}

func main() {
	c := SafeCounter{v: make(map[string]int)}
	for i := 0; i < 1000; i++ {
		go c.Inc("somekey")
	}

	time.Sleep(time.Second)
	fmt.Println(c.Value("somekey"))
}
```

<!-- fala: O contador contém um mutex e um map de inteiros. Para incrementar uma chave, Inc chama Lock, soma um e libera o acesso com Unlock. Para ler, Value adquire o mesmo lock e usa defer para liberá-lo ao retornar. Main inicia mil goroutines que incrementam a mesma chave, espera um segundo e imprime o valor observado. Essa pausa dá tempo às goroutines, mas por si só não garante que todas tenham terminado. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
