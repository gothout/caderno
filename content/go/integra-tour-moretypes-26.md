Vamos brincar um pouco com funções.

Implemente uma função `fibonacci` que devolva uma função, uma closure. A cada chamada, essa closure deve devolver o próximo [número da sequência de Fibonacci](https://en.wikipedia.org/wiki/Fibonacci_number), começando por 0, 1, 1, 2, 3, 5 e assim por diante.

```go
package main

import "fmt"

// fibonacci is a function that returns
// a function that returns an int.
func fibonacci() func() int {
}

func main() {
	f := fibonacci()
	for i := 0; i < 10; i++ {
		fmt.Println(f())
	}
}
```

<!-- fala: O tipo do resultado de fibonacci é uma função sem argumentos que devolve um inteiro. Complete o corpo de fibonacci. Em main, a variável efe recebe a função que você criou. O laço a chama dez vezes e imprime um número por vez. -->

[Abra a página do exercício no Tour de Go](https://go.dev/tour/moretypes/26) para editar e testar o programa.

## Depois de tentar

O desafio faz parte do aprendizado. Tente resolver o exercício por conta própria antes de consultar a solução a seguir. A equipe do Go revisou este exemplo, e há outras maneiras de resolver o problema.

[Solução de referência em `fib.go`](https://github.com/golang/website/blob/ab22a67e6e471ae7f2d6dbbf77eb336788cb9673/_content/tour/solutions/fib.go)

```go
// Copyright 2012 The Go Authors.  All rights reserved.
// Use of this source code is governed by a BSD-style
// license that can be found in the LICENSE file.

package main

import "fmt"

// fibonacci is a function that returns
// a function that returns an int.
func fibonacci() func() int {
	f, g := 1, 0
	return func() int {
		f, g = g, f+g
		return f
	}
}

func main() {
	f := fibonacci()
	for i := 0; i < 10; i++ {
		fmt.Println(f())
	}
}
```

<!-- fala: A solução inicia duas variáveis com um e zero. A closure atualiza as duas na mesma atribuição. A primeira recebe o valor antigo da segunda e a segunda recebe a soma dos dois valores antigos. A função devolve o novo primeiro valor. Nas dez chamadas, saem zero, um, um, dois, três, cinco, oito, treze, vinte e um e trinta e quatro. -->
