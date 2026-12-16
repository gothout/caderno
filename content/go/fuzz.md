Imagine que você escreveu uma função para inverter textos. Os testes com `"Hello, world"`, um espaço e `"!12345"` passaram. E com `"café"`? Um único acento revela um erro na primeira implementação do tutorial. Vamos descobrir por que isso acontece e transformar a descoberta em um teste que evita o retorno do problema.

## Um teste com exemplos conhecidos

Crie uma pasta chamada `fuzz`, entre nela e execute `go mod init example/fuzz`. Em `main.go`, escreva `package main` e depois a primeira versão de `Reverse`. Nesta etapa, usamos somente `go test`, que fornece o ponto de entrada dos testes.

```go
func Reverse(s string) string {
    b := []byte(s)
    for i, j := 0, len(b)-1; i < len(b)/2; i, j = i+1, j-1 {
        b[i], b[j] = b[j], b[i]
    }
    return string(b)
}
```

A função converte o texto em bytes e troca o primeiro com o último. Depois troca o segundo com o penúltimo e continua até chegar ao meio. Salve a tabela de testes em `main_test.go`.

```go
package main

import (
    "testing"
)

func TestReverse(t *testing.T) {
    testcases := []struct {
        in, want string
    }{
        {"Hello, world", "dlrow ,olleH"},
        {" ", " "},
        {"!12345", "54321!"},
    }
    for _, tc := range testcases {
        rev := Reverse(tc.in)
        if rev != tc.want {
                t.Errorf("Reverse: %q, want %q", rev, tc.want)
        }
    }
}
```

Rode `go test`. O resultado esperado é `PASS`. Acrescente o caso `{"café", "éfac"},` e repita. A letra `é` ocupa dois bytes em UTF-8. Ao inverter todos os bytes um por um, invertemos também a ordem interna desses dois bytes. O resultado deixa de ser texto UTF-8 válido.

## Do resultado exato a uma propriedade

**Fuzzing** é uma técnica de teste em que a ferramenta gera variações das entradas. Em vez de prever a resposta exata de cada variação, escrevemos propriedades que devem continuar verdadeiras. Para um texto válido, inverter duas vezes deve produzir o original e inverter uma vez deve preservar a validade do texto.

Para experimentar a descoberta automática, mantenha os três casos iniciais da tabela durante esta etapa. Acrescente `"unicode/utf8"` aos imports do arquivo de teste e, no final dele, adicione a função abaixo.

```go
func FuzzReverse(f *testing.F) {
    testcases := []string{"Hello, world", " ", "!12345"}
    for _, tc := range testcases {
        f.Add(tc)  // Use f.Add to provide a seed corpus
    }
    f.Fuzz(func(t *testing.T, orig string) {
        rev := Reverse(orig)
        doubleRev := Reverse(rev)
        if orig != doubleRev {
            t.Errorf("Before: %q, after: %q", orig, doubleRev)
        }
        if utf8.ValidString(orig) && !utf8.ValidString(rev) {
            t.Errorf("Reverse produced invalid UTF-8 string %q", rev)
        }
    })
}
```

`f.Add` informa os exemplos iniciais, conhecidos como **seed corpus**. `f.Fuzz` recebe a função que confere cada entrada. Execute o teste por um intervalo curto.

```bash
go test -fuzz='^FuzzReverse$' -fuzztime=5s
```

Os dados gerados e o tempo necessário variam. Se nada falhar, acrescente `f.Add("café")` antes de `f.Fuzz`. Quando uma entrada gerada provoca falha, o Go tenta reduzi-la e grava um exemplo em `testdata/fuzz/FuzzReverse`. A saída informa como executar novamente só aquele caso. Um `go test` normal também considera os exemplos salvos.

## Corrija a unidade de inversão

Nesta versão, `rune` representa um código Unicode. Ao converter uma string válida para `[]rune`, a letra `é` já composta vira um único elemento.

```go
func Reverse(s string) string {
    r := []rune(s)
    for i, j := 0, len(r)-1; i < len(r)/2; i, j = i+1, j-1 {
        r[i], r[j] = r[j], r[i]
    }
    return string(r)
}
```

Substitua a versão anterior e repita o teste. Há outro caso possível. Uma string em Go pode conter bytes inválidos, e a conversão para runes pode substituí-los pelo caractere de reposição. Inverter duas vezes já não recupera esses bytes. Precisamos definir o comportamento da função diante de entrada inválida.

## Programa final

O contrato escolhido no tutorial devolve o texto original e um erro para entrada inválida. Substitua o conteúdo de `main.go` por este programa.

```go
package main

import (
    "errors"
    "fmt"
    "unicode/utf8"
)

func main() {
    input := "The quick brown fox jumped over the lazy dog"
    rev, revErr := Reverse(input)
    doubleRev, doubleRevErr := Reverse(rev)
    fmt.Printf("original: %q\n", input)
    fmt.Printf("reversed: %q, err: %v\n", rev, revErr)
    fmt.Printf("reversed again: %q, err: %v\n", doubleRev, doubleRevErr)
}

func Reverse(s string) (string, error) {
    if !utf8.ValidString(s) {
        return s, errors.New("input is not valid UTF-8")
    }
    r := []rune(s)
    for i, j := 0, len(r)-1; i < len(r)/2; i, j = i+1, j-1 {
        r[i], r[j] = r[j], r[i]
    }
    return string(r), nil
}
```

A assinatura de `Reverse` mudou. Substitua também o conteúdo de `main_test.go` pela versão compatível.

```go
package main

import (
    "testing"
    "unicode/utf8"
)

func FuzzReverse(f *testing.F) {
    testcases := []string{"Hello, world", " ", "!12345"}
    for _, tc := range testcases {
        f.Add(tc) // Use f.Add to provide a seed corpus
    }
    f.Fuzz(func(t *testing.T, orig string) {
        rev, err1 := Reverse(orig)
        if err1 != nil {
            return
        }
        doubleRev, err2 := Reverse(rev)
        if err2 != nil {
            return
        }
        if orig != doubleRev {
            t.Errorf("Before: %q, after: %q", orig, doubleRev)
        }
        if utf8.ValidString(orig) && !utf8.ValidString(rev) {
            t.Errorf("Reverse produced invalid UTF-8 string %q", rev)
        }
    })
}
```

Rode `go run .`, `go test` e o mesmo comando de fuzzing. Guarde os casos gerados que ajudaram a corrigir a função. Eles passam a fazer parte dos testes de regressão, que avisam quando uma mudança traz de volta um erro antigo.

## Exercício resolvido

O teste final do tutorial retorna cedo quando `Reverse` reporta um erro. Como garantir que a função aceite `"café"` e devolva um erro justamente quando a entrada é inválida? Acrescente este teste ao arquivo final.

```go
func TestReverseContrato(t *testing.T) {
    for _, tc := range []struct {
        in, want string
        wantErr bool
    }{
        {"café", "éfac", false},
        {"", "", false},
        {"\xff", "\xff", true},
    } {
        got, err := Reverse(tc.in)
        if got != tc.want || (err != nil) != tc.wantErr {
            t.Errorf("Reverse(%q) = %q, %v", tc.in, got, err)
        }
    }
}
```

Há ainda uma escolha de produto. Uma letra seguida por um acento combinante pode ter duas runes. Uma sequência de emojis também pode formar uma única unidade visual. Para inverter o que a pessoa percebe como caracteres inteiros, seria necessário separar o texto em **grapheme clusters**, grupos de códigos que formam cada unidade visual. O contrato que acabamos de testar trabalha com runes.
