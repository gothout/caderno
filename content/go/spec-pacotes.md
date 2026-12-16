Antes de chamar `main`, Go já preparou dependências, inicializou variáveis de pacote e executou funções especiais. Quando uma variável parece começar com o valor errado, vale investigar essa ordem.

## Arquivos e imports

Cada arquivo começa com uma cláusula `package`, seguida pelas importações e declarações. Um **package** agrupa arquivos compilados juntos. O **import path** é o caminho usado para localizar outro pacote.

```go
package main

import (
    "fmt"
    texto "strings"
)

func main() {
    fmt.Println(texto.ToUpper("Go"))
}
```

O nome local `texto` só vale nesse arquivo. A forma `import _ "caminho"` solicita a inicialização do pacote por seus efeitos, como registrar um driver. Uma importação com ponto traz os nomes exportados ao escopo local e pode dificultar a identificação da origem de cada função. Ciclos de importação são inválidos.

## Dependência entre valores

Um dado sem inicialização explícita recebe o zero value de seu tipo. Na presença de expressões, cada variável de pacote precisa esperar que suas dependências estejam prontas. A relação também pode passar pelo corpo das funções chamadas.

```go
var (
	a = c + b  // == 9
	b = f()    // == 4
	c = f()    // == 5
	d = 3      // == 5 after initialization has finished
)

func f() int {
	d++
	return d
}
```

Comece por `d`. Ele não depende dos outros e recebe três. `b` e `c` precisam de `f`, que altera `d`. Entre as variáveis prontas, avança primeiro a que aparece antes. Assim, `b` recebe quatro, `c` recebe cinco e `a` recebe nove.

A dependência é analisada pelo texto do programa. Chamadas indiretas por interfaces podem ocultar uma relação. Evite construir inicializações cujo resultado dependa de efeitos difíceis de acompanhar entre arquivos.

## Init e entrada da aplicação

Os pacotes importados são inicializados antes de quem os utiliza. Cada pacote passa por esse processo uma vez. Depois das variáveis do pacote, executam-se as funções `init`. Elas não recebem parâmetros nem devolvem resultados. Quando o pacote `main` termina sua preparação, começa `main.main`.

Veja um programa completo da especificação. A ideia é produzir números e filtrar os múltiplos de cada primo encontrado. **O programa é contínuo e cria novas goroutines.** Para estudar no computador, troque o `for` sem condição dentro de `sieve` por `for i := 0; i < 5; i++` antes de executar.

```go
package main

import "fmt"

// Send the sequence 2, 3, 4, … to channel 'ch'.
func generate(ch chan<- int) {
	for i := 2; ; i++ {
		ch <- i  // Send 'i' to channel 'ch'.
	}
}

// Copy the values from channel 'src' to channel 'dst',
// removing those divisible by 'prime'.
func filter(src <-chan int, dst chan<- int, prime int) {
	for i := range src {  // Loop over values received from 'src'.
		if i%prime != 0 {
			dst <- i  // Send 'i' to channel 'dst'.
		}
	}
}

// The prime sieve: Daisy-chain filter processes together.
func sieve() {
	ch := make(chan int)  // Create a new channel.
	go generate(ch)       // Start generate() as a subprocess.
	for {
		prime := <-ch
		fmt.Print(prime, "\n")
		ch1 := make(chan int)
		go filter(ch, ch1, prime)
		ch = ch1
	}
}

func main() {
	sieve()
}
```

## Desafio

Quais números o programa limitado imprime? Os cinco primeiros primos são 2, 3, 5, 7 e 11. Quando `main` volta, o programa termina mesmo que outras goroutines estejam aguardando. Em um serviço que continua aberto, use cancelamento para encerrar também as tarefas auxiliares.
