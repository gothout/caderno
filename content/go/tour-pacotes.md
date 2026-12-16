Abra o [Tour oficial](https://go.dev/tour/basics/1) se quiser executar os exemplos no navegador. No computador, salve um programa por vez em `main.go` e rode `go run main.go`. Cada trecho com `package main` é independente.

## Localize o código que será chamado

Um **package** agrupa funções e tipos. Para usar outro pacote, escrevemos seu **import path**, o caminho entre aspas. No primeiro programa, o caminho é `math/rand` e o nome usado na chamada é `rand`.

```go
package main

import (
	"fmt"
	"math/rand"
)

func main() {
	fmt.Println("My favorite number is", rand.Intn(10))
}
```

A função `Intn(10)` produz um inteiro entre zero e nove. A parte fixa da mensagem informa que esse é o número favorito do programa. Execute algumas vezes. Um valor aleatório pode se repetir.

No próximo exemplo, `math.Sqrt` calcula a raiz quadrada de um número. Observe como várias importações ficam agrupadas entre parênteses.

```go
package main

import (
	"fmt"
	"math"
)

func main() {
	fmt.Printf("Now you have %g problems.\n", math.Sqrt(7))
}
```

## Nomes exportados

Um nome declarado no pacote e iniciado por letra maiúscula pode ser acessado de outro pacote. O Tour apresenta de propósito um exemplo que não compila.

```go
package main

import (
	"fmt"
	"math"
)

func main() {
	fmt.Println(math.pi)
}
```

Troque `math.pi` por `math.Pi`. Essa diferença de letra muda qual nome o programa está procurando.

## Funções e argumentos

Leia a assinatura a seguir em voz alta. A função `add` recebe dois números inteiros, `x` e `y`, e devolve um inteiro.

```go
package main

import "fmt"

func add(x int, y int) int {
	return x + y
}

func main() {
	fmt.Println(add(42, 13))
}
```

Os valores 42 e 13 são os argumentos da chamada. Os nomes `x` e `y` são os parâmetros que recebem esses valores. Para parâmetros seguidos com o mesmo tipo, podemos escrever o tipo uma só vez.

```go
package main

import "fmt"

func add(x, y int) int {
	return x + y
}

func main() {
	fmt.Println(add(42, 13))
}
```

## Mais de um resultado

`swap` devolve duas strings na ordem inversa. A declaração de `a` e `b` recebe os dois resultados da chamada.

```go
package main

import "fmt"

func swap(x, y string) (string, string) {
	return y, x
}

func main() {
	a, b := swap("hello", "world")
	fmt.Println(a, b)
}
```

Também é possível dar nomes aos resultados. Em `split`, os nomes `x` e `y` já existem dentro da função e começam com zero. O `return` sozinho devolve os valores que eles receberam.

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

## Desafio

Tente calcular `split(17)` antes de rodar. A multiplicação produz 68. A divisão inteira por nove produz sete. A diferença entre 17 e sete é dez. A saída contém sete e dez. Em funções mais extensas, escrever `return x, y` pode facilitar a leitura.
