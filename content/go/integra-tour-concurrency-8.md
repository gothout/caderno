**1. Implemente a função `Walk`.**

**2. Teste a função `Walk`.**

A função `tree.New(k)` constrói uma árvore binária com estrutura aleatória, mas sempre ordenada, que guarda os valores `k`, `2k`, `3k` e assim por diante até `10k`.

Crie um novo channel `ch` e inicie o percurso.

```go
go Walk(tree.New(1), ch)
```

<!-- fala: Inicie uma goroutine para chamar Walk. Passe a árvore criada com o argumento um e o novo canal. -->

Depois, leia e imprima dez valores do canal. Os números devem ser 1, 2, 3 e assim por diante até 10.

**3. Implemente a função `Same`.** Use `Walk` para determinar se `t1` e `t2` armazenam os mesmos valores.

**4. Teste a função `Same`.**

A chamada `Same(tree.New(1), tree.New(1))` deve devolver verdadeiro. Já `Same(tree.New(1), tree.New(2))` deve devolver falso.

Consulte a [documentação de Tree](https://godoc.org/golang.org/x/tour/tree#Tree).

```go
package main

import "golang.org/x/tour/tree"

// Walk walks the tree t sending all values
// from the tree to the channel ch.
func Walk(t *tree.Tree, ch chan int)

// Same determines whether the trees
// t1 and t2 contain the same values.
func Same(t1, t2 *tree.Tree) bool

func main() {
}
```

<!-- fala: O esqueleto importa o pacote tree. A função Walk deve receber uma árvore e enviar todos os seus valores pelo canal de inteiros. A função Same recebe duas árvores e devolve um booleano. Complete as duas funções e escreva os testes dentro de main. -->

[Abra a página do exercício no Tour de Go](https://go.dev/tour/concurrency/8) para editar e testar o programa.

## Depois de tentar

O desafio faz parte do aprendizado. Tente resolver o exercício por conta própria antes de consultar as soluções a seguir. A equipe do Go revisou as duas, e há outras maneiras de resolver o problema.

**Atenção.** A primeira versão pode deixar goroutines bloqueadas em um envio quando a comparação detecta uma diferença e retorna cedo. A segunda versão usa um canal de cancelamento para resolver esse problema.

[Solução de referência em `binarytrees.go`](https://github.com/golang/website/blob/ab22a67e6e471ae7f2d6dbbf77eb336788cb9673/_content/tour/solutions/binarytrees.go)

```go
// Copyright 2012 The Go Authors.  All rights reserved.
// Use of this source code is governed by a BSD-style
// license that can be found in the LICENSE file.

package main

import (
	"fmt"

	"golang.org/x/tour/tree"
)

func walkImpl(t *tree.Tree, ch chan int) {
	if t == nil {
		return
	}
	walkImpl(t.Left, ch)
	ch <- t.Value
	walkImpl(t.Right, ch)
}

// Walk walks the tree t sending all values
// from the tree to the channel ch.
func Walk(t *tree.Tree, ch chan int) {
	walkImpl(t, ch)
	// Need to close the channel here
	close(ch)
}

// Same determines whether the trees
// t1 and t2 contain the same values.
// NOTE: The implementation leaks goroutines when trees are different.
// See binarytrees_quit.go for a better solution.
func Same(t1, t2 *tree.Tree) bool {
	w1, w2 := make(chan int), make(chan int)

	go Walk(t1, w1)
	go Walk(t2, w2)

	for {
		v1, ok1 := <-w1
		v2, ok2 := <-w2
		if !ok1 || !ok2 {
			return ok1 == ok2
		}
		if v1 != v2 {
			return false
		}
	}
}

func main() {
	fmt.Print("tree.New(1) == tree.New(1): ")
	if Same(tree.New(1), tree.New(1)) {
		fmt.Println("PASSED")
	} else {
		fmt.Println("FAILED")
	}

	fmt.Print("tree.New(1) != tree.New(2): ")
	if !Same(tree.New(1), tree.New(2)) {
		fmt.Println("PASSED")
	} else {
		fmt.Println("FAILED")
	}
}
```

<!-- fala: A primeira versão percorre recursivamente o lado esquerdo, envia o valor do nó e depois percorre o lado direito. Walk fecha o canal ao terminar. Same inicia um percurso para cada árvore e compara os dois canais, valor por valor. Se um terminar, os dois precisam ter terminado juntos. Se os números divergirem, devolve falso. Os testes passam, mas nesse caso podem sobrar goroutines presas tentando enviar. -->

[Solução de referência em `binarytrees_quit.go`](https://github.com/golang/website/blob/ab22a67e6e471ae7f2d6dbbf77eb336788cb9673/_content/tour/solutions/binarytrees_quit.go)

```go
// Copyright 2015 The Go Authors.  All rights reserved.
// Use of this source code is governed by a BSD-style
// license that can be found in the LICENSE file.

package main

import (
	"fmt"

	"golang.org/x/tour/tree"
)

func walkImpl(t *tree.Tree, ch, quit chan int) {
	if t == nil {
		return
	}
	walkImpl(t.Left, ch, quit)
	select {
	case ch <- t.Value:
		// Value successfully sent.
	case <-quit:
		return
	}
	walkImpl(t.Right, ch, quit)
}

// Walk walks the tree t sending all values
// from the tree to the channel ch.
func Walk(t *tree.Tree, ch, quit chan int) {
	walkImpl(t, ch, quit)
	close(ch)
}

// Same determines whether the trees
// t1 and t2 contain the same values.
func Same(t1, t2 *tree.Tree) bool {
	w1, w2 := make(chan int), make(chan int)
	quit := make(chan int)
	defer close(quit)

	go Walk(t1, w1, quit)
	go Walk(t2, w2, quit)

	for {
		v1, ok1 := <-w1
		v2, ok2 := <-w2
		if !ok1 || !ok2 {
			return ok1 == ok2
		}
		if v1 != v2 {
			return false
		}
	}
}

func main() {
	fmt.Print("tree.New(1) == tree.New(1): ")
	if Same(tree.New(1), tree.New(1)) {
		fmt.Println("PASSED")
	} else {
		fmt.Println("FAILED")
	}

	fmt.Print("tree.New(1) != tree.New(2): ")
	if !Same(tree.New(1), tree.New(2)) {
		fmt.Println("PASSED")
	} else {
		fmt.Println("FAILED")
	}
}
```

<!-- fala: A segunda versão acrescenta o canal quit. Same adia o fechamento desse canal com defer, para sinalizar o fim da comparação em qualquer retorno. Cada percurso usa select para enviar o valor ou sair ao perceber o cancelamento. Assim, quando as árvores diferem e a comparação para, os percursos podem terminar. Os testes confirmam igualdade para as duas árvores de múltiplos de um e diferença ao comparar múltiplos de um e de dois. -->
