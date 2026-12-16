Você precisa escrever uma mensagem diferente para cada sistema operacional. Um **switch** expressa a escolha entre vários casos e permite manter o valor que está sendo comparado em um único lugar.

## Escolha por valor

```go
package main

import (
	"fmt"
	"runtime"
)

func main() {
	fmt.Print("Go runs on ")
	switch os := runtime.GOOS; os {
	case "darwin":
		fmt.Println("macOS.")
	case "linux":
		fmt.Println("Linux.")
	default:
		// freebsd, openbsd,
		// plan9, windows...
		fmt.Printf("%s.\n", os)
	}
}
```

A expressão `runtime.GOOS` identifica o sistema para o qual o programa foi compilado. Se você rodar o código em um serviço on-line, pode ver o sistema desse serviço. A variável `os` existe dentro do switch. `default` cobre os demais casos.

O programa executa o primeiro caso correspondente e termina a escolha. Para continuar de propósito no caso seguinte, existe `fallthrough`, usado em casos específicos.

## Ordem dos casos

```go
package main

import (
	"fmt"
	"time"
)

func main() {
	fmt.Println("When's Saturday?")
	today := time.Now().Weekday()
	switch time.Saturday {
	case today + 0:
		fmt.Println("Today.")
	case today + 1:
		fmt.Println("Tomorrow.")
	case today + 2:
		fmt.Println("In two days.")
	default:
		fmt.Println("Too far away.")
	}
}
```

A pergunta aqui é quanto falta para sábado. Se a primeira alternativa corresponder, as demais não precisam ser avaliadas. Nos ambientes em que o relógio é simulado, a data pode diferir da data do seu celular.

Sem uma expressão depois de `switch`, cada `case` pode apresentar sua condição booleana. No próximo programa, estar antes do meio-dia também significa estar antes das cinco da tarde. A primeira condição verdadeira vence.

```go
package main

import (
	"fmt"
	"time"
)

func main() {
	t := time.Now()
	switch {
	case t.Hour() < 12:
		fmt.Println("Good morning!")
	case t.Hour() < 17:
		fmt.Println("Good afternoon.")
	default:
		fmt.Println("Good evening.")
	}
}
```

## Defer e ordem de saída

A palavra `defer` registra uma chamada para o fim da função atual. O primeiro programa registra a impressão de uma palavra e imprime a outra imediatamente.

```go
package main

import "fmt"

func main() {
	defer fmt.Println("world")

	fmt.Println("hello")
}
```

A frase sai na ordem esperada, começando por hello. As chamadas adiadas se comportam como uma pilha. A última registrada é a primeira executada.

```go
package main

import "fmt"

func main() {
	fmt.Println("counting")

	for i := 0; i < 10; i++ {
		defer fmt.Println(i)
	}

	fmt.Println("done")
}
```

O argumento `i` é avaliado ao registrar cada impressão. Por isso os números saem de nove até zero. Essa propriedade é útil para fechar arquivos logo depois de confirmar que a abertura funcionou.

## Exercício

Imagine um laço que abre mil arquivos na mesma função e registra `defer arquivo.Close()` a cada volta. Quando os arquivos serão fechados? Ao terminar a função. Para fechar cada arquivo ao fim do processamento individual, mova o processamento de um arquivo para uma função auxiliar.
