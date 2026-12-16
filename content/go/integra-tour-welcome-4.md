O Tour usa o [Go Playground](https://play.golang.org/), um serviço web que roda nos servidores do [projeto Go](https://go.dev/).

O serviço recebe um programa em Go, compila o código, faz a ligação dos componentes e executa o programa em um ambiente isolado, uma *sandbox*. Em seguida, devolve a saída.

Há limites para os programas que podem rodar no Playground.

- No Playground, o relógio começa em 10 de novembro de 2009, às 23 horas em UTC. Descobrir o significado dessa data é um exercício para você. Esse ponto de partida torna a saída dos programas previsível e facilita o uso de cache.
- Também há limites de tempo de execução e de uso de CPU e memória. O programa não pode acessar máquinas externas pela rede.

O Playground usa a versão estável mais recente do Go.

Para saber mais, leia [Inside the Go Playground](https://go.dev/blog/playground).

```go
package main

import (
	"fmt"
	"time"
)

func main() {
	fmt.Println("Welcome to the playground!")

	fmt.Println("The time is", time.Now())
}
```

<!-- fala: O programa importa os pacotes fmt e time. A primeira chamada de Println dá as boas-vindas ao Playground. A segunda mostra o horário devolvido por time ponto Now. Compare a data nessa saída com a que aparece quando você executa o mesmo código no seu computador. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
