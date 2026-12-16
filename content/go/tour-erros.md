Uma interface pequena pode oferecer um comportamento útil para muitos tipos. Nesta aula vamos usar quatro contratos da biblioteca padrão para formatar dados, relatar falhas, ler bytes e produzir imagens.

## Stringer

A interface `fmt.Stringer` pede o método `String() string`. O pacote de formatação pode chamá-lo para apresentar um valor de forma legível.

```go
package main

import "fmt"

type Person struct {
	Name string
	Age  int
}

func (p Person) String() string {
	return fmt.Sprintf("%v (%v years)", p.Name, p.Age)
}

func main() {
	a := Person{"Arthur Dent", 42}
	z := Person{"Zaphod Beeblebrox", 9001}
	fmt.Println(a, z)
}
```

No desafio, complete o tipo `IPAddr` com um método que apresente seus quatro bytes separados por pontos. Faça `IPAddr{1, 2, 3, 4}` aparecer como `1.2.3.4`.

```go
package main

import "fmt"

type IPAddr [4]byte

// TODO: Add a "String() string" method to IPAddr.

func main() {
	hosts := map[string]IPAddr{
		"loopback":  {127, 0, 0, 1},
		"googleDNS": {8, 8, 8, 8},
	}
	for name, ip := range hosts {
		fmt.Printf("%v: %v\n", name, ip)
	}
}
```

## Error

A interface `error` pede `Error() string`. Um tipo personalizado pode guardar o instante da falha e informações que serão usadas ao construir a mensagem.

```go
package main

import (
	"fmt"
	"time"
)

type MyError struct {
	When time.Time
	What string
}

func (e *MyError) Error() string {
	return fmt.Sprintf("at %v, %s",
		e.When, e.What)
}

func run() error {
	return &MyError{
		time.Now(),
		"it didn't work",
	}
}

func main() {
	if err := run(); err != nil {
		fmt.Println(err)
	}
}
```

Quando uma função retorna um erro, confira `err != nil` antes de usar o resultado. O exercício abaixo quer uma falha específica para a raiz quadrada de um número negativo.

```go
package main

import (
	"fmt"
)

func Sqrt(x float64) (float64, error) {
	return 0, nil
}

func main() {
	fmt.Println(Sqrt(2))
	fmt.Println(Sqrt(-2))
}
```

Crie `type ErrNegativeSqrt float64` e implemente `Error`. Converter o receiver para `float64` antes de formatá-lo evita chamar o próprio método indefinidamente.

## Reader

A interface `io.Reader` permite ler dados de várias fontes em um buffer fornecido pelo chamador. O método `Read` informa quantos bytes são válidos e também pode retornar um erro.

```go
package main

import (
	"fmt"
	"io"
	"strings"
)

func main() {
	r := strings.NewReader("Hello, Reader!")

	b := make([]byte, 8)
	for {
		n, err := r.Read(b)
		fmt.Printf("n = %v err = %v b = %v\n", n, err, b)
		fmt.Printf("b[:n] = %q\n", b[:n])
		if err == io.EOF {
			break
		}
	}
}
```

A segunda leitura pode deixar no fim de `b` alguns bytes da primeira leitura. Processe apenas `b[:n]`. Uma chamada pode entregar bytes junto com `io.EOF`, o sinal de fim. Em aplicações, trate também os demais erros.

No primeiro exercício, faça `MyReader` preencher todas as posições disponíveis com a letra A.

```go
package main

import "golang.org/x/tour/reader"

type MyReader struct{}

// TODO: Add a Read([]byte) (int, error) method to MyReader.

func main() {
	reader.Validate(MyReader{})
}
```

No seguinte, leia do campo `r`, altere apenas as letras de `p[:n]` e devolva a quantidade e o erro recebidos. ROT13 desloca cada letra treze posições dentro do alfabeto.

```go
package main

import (
	"io"
	"os"
	"strings"
)

type rot13Reader struct {
	r io.Reader
}

func main() {
	s := strings.NewReader("Lbh penpxrq gur pbqr!")
	r := rot13Reader{s}
	io.Copy(os.Stdout, &r)
}
```

## Image

`image.Image` usa três métodos. `Bounds` indica a região da imagem, `ColorModel` descreve o modelo de cor e `At` fornece a cor de uma coordenada.

```go
package main

import (
	"fmt"
	"image"
)

func main() {
	m := image.NewRGBA(image.Rect(0, 0, 100, 100))
	fmt.Println(m.Bounds())
	fmt.Println(m.At(0, 0).RGBA())
}
```

Agora implemente esses métodos em `Image`. Experimente gerar cada pixel conforme a posição em vez de guardar toda a imagem numa matriz.

```go
package main

import "golang.org/x/tour/pic"

type Image struct{}

func main() {
	m := Image{}
	pic.ShowImage(m)
}
```

## Confira o resultado

Os exercícios trazem partes incompletas. Algumas precisam de implementação antes de compilar. A página de [soluções do Tour](respostas-tour.md) mostra como completar cada método e quais importações acrescentar.
