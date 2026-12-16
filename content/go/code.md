Até aqui você usou dois módulos para praticar dependências. Quando a aplicação e a biblioteca são sempre publicadas juntas, muitas vezes basta um módulo com vários pacotes. O guia oficial mostra essa organização com uma função que inverte texto.

## Prepare o projeto

Em uma pasta nova, crie um módulo para este exercício.

```bash
mkdir exemplo-texto
cd exemplo-texto
go mod init example/user/hello
mkdir morestrings
```

O nome da pasta no computador pode diferir do caminho declarado em `module`. O import de cada pacote interno parte desse caminho e acrescenta os subdiretórios.

## Implemente um pacote reutilizável

Salve `morestrings/reverse.go`.

```go
// Package morestrings implements additional functions to manipulate UTF-8
// encoded strings, beyond what is provided in the standard "strings" package.
package morestrings

// ReverseRunes returns its argument string reversed rune-wise left to right.
func ReverseRunes(s string) string {
    r := []rune(s)
    for i, j := 0, len(r)-1; i < len(r)/2; i, j = i+1, j-1 {
        r[i], r[j] = r[j], r[i]
    }
    return string(r)
}
```

Uma **rune** representa um code point Unicode. Ao converter a string em um slice de runes, evitamos quebrar acidentalmente os bytes de um caractere UTF-8 ao inverter a ordem. Caracteres visuais formados por várias runes, como certos emojis, ainda podem se separar.

A primeira e a última posições trocam de lugar. Os índices caminham para o centro e o laço termina na metade da sequência.

## Importe o pacote do módulo

Crie `hello.go` na raiz do projeto.

```go
package main

import (
    "fmt"

    "example/user/hello/morestrings"
)

func main() {
    fmt.Println(morestrings.ReverseRunes("!oG ,olleH"))
}
```

Rode `go run .`. A ordem invertida do texto produz `Hello, Go!`. Como `morestrings` já pertence ao módulo, não foi necessário cadastrar outro `go.mod` nem usar `replace`.

## Compare com uma dependência de fora

O próximo exemplo usa também `github.com/google/go-cmp/cmp`, uma biblioteca externa. Substitua o conteúdo de `hello.go`.

```go
package main

import (
    "fmt"

    "example/user/hello/morestrings"
    "github.com/google/go-cmp/cmp"
)

func main() {
    fmt.Println(morestrings.ReverseRunes("!oG ,olleH"))
    fmt.Println(cmp.Diff("Hello World", "Hello Go"))
}
```

Rode `go mod tidy` e depois `go run .`. Confira os registros em `go.mod` e `go.sum`. O código baixado normalmente fica no **module cache**, a pasta compartilhada de dependências.

## Teste a função

Crie `morestrings/reverse_test.go`.

```go
package morestrings

import "testing"

func TestReverseRunes(t *testing.T) {
    cases := []struct {
        in, want string
    }{
        {"Hello, world", "dlrow ,olleH"},
        {"Hello, 世界", "界世 ,olleH"},
        {"", ""},
    }
    for _, c := range cases {
        got := ReverseRunes(c.in)
        if got != c.want {
            t.Errorf("ReverseRunes(%q) == %q, want %q", c.in, got, c.want)
        }
    }
}
```

Esse **table-driven test** reúne vários casos em uma tabela e aplica o mesmo procedimento a cada linha. Observe a string vazia, a frase com caracteres latinos e o exemplo com ideogramas.

```bash
go fmt ./...
go test ./...
go build ./...
```

## Exercício com solução

Inclua o par `{"ação", "oãça"}` no conjunto de testes. Faça também um teste com um único caractere. O laço não precisa trocar nenhuma posição nesse caso. Para separar código de uso estritamente interno do módulo, estude a convenção de diretórios [internal](https://go.dev/doc/modules/layout).
