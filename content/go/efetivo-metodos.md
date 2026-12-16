Quando `fmt.Println` recebe um valor criado por você, como ele descobre que deve exibir `9.09TB`? O programa que vamos executar combina constantes, métodos e uma interface da biblioteca padrão. Em seguida, vamos usar a mesma ideia para receber dados através de `fmt.Fprintf`.

## Constantes que seguem um padrão

Salve o exemplo `ByteSize` do guia em um arquivo `main.go` e execute `go run main.go`.

```go
// Copyright 2009 The Go Authors. All rights reserved.
// Use of this source code is governed by a BSD-style
// license that can be found in the LICENSE file.

package main

import "fmt"

type ByteSize float64

const (
	_           = iota // ignore first value by assigning to blank identifier
	KB ByteSize = 1 << (10 * iota)
	MB
	GB
	TB
	PB
	EB
	ZB
	YB
)

func (b ByteSize) String() string {
	switch {
	case b >= YB:
		return fmt.Sprintf("%.2fYB", b/YB)
	case b >= ZB:
		return fmt.Sprintf("%.2fZB", b/ZB)
	case b >= EB:
		return fmt.Sprintf("%.2fEB", b/EB)
	case b >= PB:
		return fmt.Sprintf("%.2fPB", b/PB)
	case b >= TB:
		return fmt.Sprintf("%.2fTB", b/TB)
	case b >= GB:
		return fmt.Sprintf("%.2fGB", b/GB)
	case b >= MB:
		return fmt.Sprintf("%.2fMB", b/MB)
	case b >= KB:
		return fmt.Sprintf("%.2fKB", b/KB)
	}
	return fmt.Sprintf("%.2fB", b)
}

func main() {
	fmt.Println(YB, ByteSize(1e13))
}
```

Em cada nova declaração do bloco `const`, `iota` avança uma unidade. A primeira posição vale zero e é descartada com `_`. Na linha de `KB`, `iota` vale um e `1 << 10` resulta em 1024. Na linha seguinte, a expressão anterior é reaproveitada com `iota` igual a dois. Assim `MB` representa 1024 ao quadrado.

O exemplo histórico usa nomes como `KB` para potências de dois. Em uma interface que distingue unidades decimais e binárias, rotule 1024 bytes como `KiB` e 1000 bytes como `kB`.

O método `String` procura a maior unidade aplicável e formata o número com duas casas. O programa mostra `1.00YB 9.09TB`. O parâmetro `b ByteSize` antes do nome do método é o **receiver**, o valor sobre o qual o método atua.

## Quando as variáveis recebem seus valores

Constantes precisam de expressões constantes. Já uma variável de package pode receber o resultado de uma função durante a inicialização.

```go
var (
    home   = os.Getenv("HOME")
    user   = os.Getenv("USER")
    gopath = os.Getenv("GOPATH")
)
```

Após a inicialização dos packages importados, o Go resolve as variáveis do package considerando as dependências entre elas. Depois executa as funções chamadas `init`. Elas não recebem argumentos nem devolvem resultados. Um programa pode ter várias. Use essa fase para inicializações que realmente precisam acontecer ao importar o package. Quando a configuração depende de uma conta, de um serviço ou de um arquivo que pode faltar, uma função explícita que devolve `error` dá ao chamador a oportunidade de decidir como agir.

## Um receiver que modifica o destino

`ByteSize.String` só precisa ler o valor. Já um tipo `ByteSlice` que recebe bytes pode precisar atualizar o comprimento e até o array usado pelo slice. Use um **pointer receiver**, que permite trocar o valor apontado. Em outro arquivo de prática, experimente esta versão completa do exemplo de escrita.

```go
package main

import "fmt"

type ByteSlice []byte

func (p *ByteSlice) Write(data []byte) (int, error) {
    *p = append(*p, data...)
    return len(data), nil
}

func main() {
    var b ByteSlice
    fmt.Fprintf(&b, "This hour has %d days\n", 7)
    fmt.Print(string(b))
}
```

A função `Fprintf` espera um `io.Writer`, uma interface que exige `Write([]byte) (int, error)`. O tipo `*ByteSlice` oferece exatamente esse método. Portanto, `&b` pode ocupar essa posição sem uma declaração adicional. Se você passar `b` por valor à função, o compilador vai indicar que o tipo não satisfaz a interface.

## Converta valores sem alterar o original

O guia também define `Sequence` como uma lista de inteiros. Ela implementa `Len`, `Less` e `Swap` para que `sort.Sort` consiga ordenar os dados. O programa é independente dos anteriores.

```go
// Copyright 2009 The Go Authors. All rights reserved.
// Use of this source code is governed by a BSD-style
// license that can be found in the LICENSE file.

package main

import (
	"fmt"
	"sort"
)

func main() {
	seq := Sequence{6, 2, -1, 44, 16}
	sort.Sort(seq)
	fmt.Println(seq)
}

type Sequence []int

// Methods required by sort.Interface.
func (s Sequence) Len() int {
	return len(s)
}
func (s Sequence) Less(i, j int) bool {
	return s[i] < s[j]
}
func (s Sequence) Swap(i, j int) {
	s[i], s[j] = s[j], s[i]
}

// Copy returns a copy of the Sequence.
func (s Sequence) Copy() Sequence {
	copy := make(Sequence, 0, len(s))
	return append(copy, s...)
}

// Method for printing - sorts the elements before printing.
func (s Sequence) String() string {
	s = s.Copy() // Make a copy; don't overwrite argument.
	sort.Sort(s)
	str := "["
	for i, elem := range s { // Loop is O(N²); will fix that in next example.
		if i > 0 {
			str += " "
		}
		str += fmt.Sprint(elem)
	}
	return str + "]"
}
```

A saída mostra `[-1 2 6 16 44]`. O método `Copy` protege o original quando a ordenação é feita para impressão. Para reduzir concatenações repetidas, substitua apenas o método `String` pela versão a seguir.

```go
func (s Sequence) String() string {
    s = s.Copy()
    sort.IntSlice(s).Sort()
    return fmt.Sprint([]int(s))
}
```

A conversão para `sort.IntSlice` disponibiliza o método `Sort` da biblioteca padrão. A conversão final para `[]int` evita chamar `Sequence.String` recursivamente. A cópia dos elementos veio de `Copy`. A simples troca de tipo do slice ainda compartilharia o array.

## Examine o valor guardado em uma interface

Uma **type assertion** verifica se uma interface guarda um valor de determinado tipo. Na forma com dois resultados, `ok` indica o sucesso. Considere `var value any = "Go"`.

```go
str, ok := value.(string)
if ok {
    fmt.Printf("string value is: %q\n", str)
} else {
    fmt.Printf("value is not a string\n")
}
```

Se trocar a entrada por `var value any = 7`, o programa entra no `else`. A forma `str := value.(string)` causaria um `panic` nesse caso. Também é possível verificar se um valor implementa outra interface, por exemplo, `fmt.Stringer`.

Interfaces pequenas permitem que implementações diferentes sejam usadas pela mesma função. Em `net/http`, uma função comum com a assinatura correta pode se tornar um `http.Handler` pela conversão para `http.HandlerFunc`. Veja a estrutura desse adaptador dentro do package HTTP.

```go
// The HandlerFunc type is an adapter to allow the use of
// ordinary functions as HTTP handlers.  If f is a function
// with the appropriate signature, HandlerFunc(f) is a
// Handler object that calls f.
type HandlerFunc func(ResponseWriter, *Request)

// ServeHTTP calls f(w, req).
func (f HandlerFunc) ServeHTTP(w ResponseWriter, req *Request) {
    f(w, req)
}
```

## Exercício resolvido

Remova `sort.Sort(seq)` da função `main` do exemplo `Sequence`. Antes e depois de `fmt.Println(seq)`, escreva `fmt.Println([]int(seq))`. A primeira e a última linha devem exibir `[6 2 -1 44 16]`, enquanto a linha do meio aparece ordenada. Se você remover a cópia de dentro de `String`, a última linha também aparecerá ordenada. Uma simples impressão terá modificado os dados do chamador.
