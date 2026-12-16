Go tem ponteiros. Um ponteiro guarda o endereço de memória de um valor.

O tipo `*T` representa um ponteiro para um valor do tipo `T`. Seu valor zero é `nil`.

```go
var p *int
```

<!-- fala: A declaração cria uma variável pê que pode apontar para um inteiro. Nesse momento, ela vale nil. -->

O operador `&` produz um ponteiro para o operando.

```go
i := 42
p = &i
```

<!-- fala: A variável i recebe quarenta e dois. O operador e comercial antes de i fornece o endereço dessa variável, e pê passa a guardar esse endereço. -->

O operador `*` permite acessar o valor apontado.

```go
fmt.Println(*p) // read i through the pointer p
*p = 21         // set i through the pointer p
```

<!-- fala: Na primeira linha, o asterisco antes de pê permite ler e imprimir o valor de i. Na segunda, a atribuição por meio desse mesmo ponteiro muda o valor de i para vinte e um. -->

Essa operação é chamada de **desreferenciação** (*dereferencing*) ou **indireção** (*indirection*).

Diferentemente de C, Go não oferece aritmética de ponteiros.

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

<!-- fala: I começa em quarenta e dois e jota em dois mil setecentos e um. Primeiro, pê aponta para i. O programa imprime quarenta e dois por meio de pê e muda esse valor para vinte e um. Ao imprimir i, vemos vinte e um. Depois pê passa a apontar para jota. O programa divide o valor apontado por trinta e sete e grava o resultado no mesmo lugar. Jota passa a valer setenta e três. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
