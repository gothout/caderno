Uma variável guarda um dado em algum lugar da memória. Um **pointer** é um valor que identifica o endereço desse dado. Dois nomes podem chegar ao mesmo dado e observar a mesma alteração.

## Obter o endereço e acessar o valor

```go
package main

import "fmt"

func main() {
	i, j := 42, 2701

	p := &i         // point to i
	fmt.Println(*p) // read i through the pointer
	*p = 21         // set i through the pointer
	fmt.Println(i)  // see the new value of i

	p = &j         // point to j
	*p = *p / 37   // divide j through the pointer
	fmt.Println(j) // see the new value of j
}
```

`&i` obtém o endereço de `i`. `*p` permite ler ou escrever no endereço guardado por `p`. Primeiro aparece 42. A atribuição através de `p` altera `i` para 21. Depois `p` passa a apontar para `j` e a divisão deixa `j` com 73.

Uma variável de tipo `*int` sem inicialização contém `nil`. Tentar acessar `*p` nessa situação provoca `panic`. Verifique se o ponteiro pode ser nulo.

## Struct para reunir dados

Uma **struct** é um conjunto de campos. No Tour, `Vertex` guarda as coordenadas de um ponto.

```go
package main

import "fmt"

type Vertex struct {
	X int
	Y int
}

func main() {
	fmt.Println(Vertex{1, 2})
}
```

Use o ponto para acessar o campo desejado.

```go
package main

import "fmt"

type Vertex struct {
	X int
	Y int
}

func main() {
	v := Vertex{1, 2}
	v.X = 4
	fmt.Println(v.X)
}
```

Ao trabalhar com um pointer para a struct, a linguagem permite escrever `p.X` em vez de `(*p).X`.

```go
package main

import "fmt"

type Vertex struct {
	X int
	Y int
}

func main() {
	v := Vertex{1, 2}
	p := &v
	p.X = 1e9
	fmt.Println(v)
}
```

## Formas de criar uma struct

Um **struct literal** escreve os valores iniciais junto ao nome do tipo. Nomear os campos permite escolher só os que precisam de conteúdo diferente do zero value.

```go
package main

import "fmt"

type Vertex struct {
	X, Y int
}

var (
	v1 = Vertex{1, 2}  // has type Vertex
	v2 = Vertex{X: 1}  // Y:0 is implicit
	v3 = Vertex{}      // X:0 and Y:0
	p  = &Vertex{1, 2} // has type *Vertex
)

func main() {
	fmt.Println(v1, p, v2, v3)
}
```

Compare o valor de `v3` com o de `p`. Um usa os valores iniciais da estrutura e o outro fornece um endereço para uma estrutura inicializada.

## Arrays

Um **array** guarda uma quantidade fixa de elementos de um mesmo tipo. O comprimento faz parte do tipo. Uma variável `[2]string` não aceita diretamente um `[3]string`.

```go
package main

import "fmt"

func main() {
	var a [2]string
	a[0] = "Hello"
	a[1] = "World"
	fmt.Println(a[0], a[1])
	fmt.Println(a)

	primes := [6]int{2, 3, 5, 7, 11, 13}
	fmt.Println(primes)
}
```

A primeira posição é zero. Em um array de seis números, a última posição é cinco. Ao atribuir o array a outra variável, os elementos são copiados.

## Exercício resolvido

Crie `a := [2]int{10, 20}`, depois `b := a` e `b[0] = 99`. Qual valor fica em `a[0]`? Dez. Para observar a alteração pelo nome original, use `b := &a`. Nesse caso, `b[0] = 99` chega ao array apontado.
