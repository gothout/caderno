Uma alteração em `randomFormat` pode remover o nome da mensagem sem provocar erro de compilação. Um teste automatizado permite descobrir esse problema toda vez que alguém roda a suíte.

## Defina os comportamentos esperados

Na pasta `greetings`, crie `greetings_test.go`. O sufixo `_test.go` indica ao comando Go que o arquivo participa dos testes.

```go
package greetings

import (
    "testing"
    "regexp"
)

// TestHelloName calls greetings.Hello with a name, checking
// for a valid return value.
func TestHelloName(t *testing.T) {
    name := "Gladys"
    want := regexp.MustCompile(`\b`+name+`\b`)
    msg, err := Hello("Gladys")
    if !want.MatchString(msg) || err != nil {
        t.Errorf(`Hello("Gladys") = %q, %v, want match for %#q, nil`, msg, err, want)
    }
}

// TestHelloEmpty calls greetings.Hello with an empty string,
// checking for an error.
func TestHelloEmpty(t *testing.T) {
    msg, err := Hello("")
    if msg != "" || err == nil {
        t.Errorf(`Hello("") = %q, %v, want "", error`, msg, err)
    }
}
```

Cada função de teste começa com `Test` e recebe um `*testing.T`, o objeto usado para registrar falhas. O primeiro caso utiliza uma **regular expression**, um padrão de busca de texto. O padrão procura o nome Gladys como uma palavra e aceita qualquer uma das três saudações.

O segundo verifica a entrada vazia. Para passar, a resposta precisa conter texto vazio e um erro diferente de `nil`. A condição usa `||` porque qualquer desvio já é suficiente para acusar falha.

## Rode os casos

```bash
go test
go test -v
go test -run '^TestHelloEmpty$'
```

O primeiro comando apresenta o resultado geral. `-v` detalha os casos executados. `-run` permite selecionar um nome usando um padrão.

## Comprove que o teste detecta um defeito

Faça uma mudança temporária apenas na função `Hello` de `greetings.go`.

```go
// Hello returns a greeting for the named person.
func Hello(name string) (string, error) {
    // If no name was given, return an error with a message.
    if name == "" {
        return name, errors.New("empty name")
    }
    // Create a message using a random format.
    // message := fmt.Sprintf(randomFormat(), name)
    message := fmt.Sprint(randomFormat())
    return message, nil
}
```

A linha modificada usa `fmt.Sprint` sem fornecer o nome. A string continua existindo, mas fica com o marcador de formato no lugar da pessoa. Rode `go test`. O caso `TestHelloName` deve falhar.

Restaure `message := fmt.Sprintf(randomFormat(), name)`, remova a linha com `Sprint` e execute os testes novamente.

## Exercício com solução

Como testar a lista de nomes sem depender do sorteio? Confira a quantidade de entradas e a presença de cada chave. Acrescente o teste abaixo.

```go
func TestHellos(t *testing.T) {
    nomes := []string{"Bia", "Caio"}
    mensagens, err := Hellos(nomes)
    if err != nil {
        t.Fatal(err)
    }
    if len(mensagens) != len(nomes) {
        t.Fatalf("recebi %d entradas", len(mensagens))
    }
    for _, nome := range nomes {
        if mensagens[nome] == "" {
            t.Errorf("faltou a saudação de %s", nome)
        }
    }
}
```

Nesse contrato, uma mensagem válida sempre tem conteúdo. Por isso consultar o valor vazio identifica tanto a chave ausente quanto a resposta vazia.
