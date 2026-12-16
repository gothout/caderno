A função já valida o nome. Queremos variar a frase sem mudar a chamada usada pela aplicação. Vamos separar a escolha do formato da montagem da mensagem.

## Guarde as opções em um slice

Substitua o conteúdo de `greetings/greetings.go`.

```go
package greetings

import (
    "errors"
    "fmt"
    "math/rand"
)

// Hello returns a greeting for the named person.
func Hello(name string) (string, error) {
    // If no name was given, return an error with a message.
    if name == "" {
        return name, errors.New("empty name")
    }
    // Create a message using a random format.
    message := fmt.Sprintf(randomFormat(), name)
    return message, nil
}

// randomFormat returns one of a set of greeting messages. The returned
// message is selected at random.
func randomFormat() string {
    // A slice of message formats.
    formats := []string{
        "Hi, %v. Welcome!",
        "Great to see you, %v!",
        "Hail, %v! Well met!",
    }

    // Return a randomly selected message format by specifying
    // a random index for the slice of formats.
    return formats[rand.Intn(len(formats))]
}
```

Um **slice** guarda uma sequência de valores do mesmo tipo. Aqui o elemento é uma string que contém o marcador `%v`. A função `randomFormat` começa por minúscula, então só o pacote `greetings` pode usá-la.

A expressão `len(formats)` vale três. A chamada `rand.Intn(3)` devolve um inteiro de zero até dois, exatamente os índices disponíveis. Se a lista estivesse vazia, `Intn(0)` provocaria `panic`. Neste programa as três opções são fixas.

`math/rand` atende à escolha recreativa das frases. Para segredos e outros valores que exijam imprevisibilidade, consulte `crypto/rand`.

## Refaça uma chamada válida

Atualize `hello/hello.go`.

```go
package main

import (
    "fmt"
    "log"

    "example.com/greetings"
)

func main() {
    // Set properties of the predefined Logger, including
    // the log entry prefix and a flag to disable printing
    // the time, source file, and line number.
    log.SetPrefix("greetings: ")
    log.SetFlags(0)

    // Request a greeting message.
    message, err := greetings.Hello("Gladys")
    // If an error was returned, print it to the console and
    // exit the program.
    if err != nil {
        log.Fatal(err)
    }

    // If no error was returned, print the returned message
    // to the console.
    fmt.Println(message)
}
```

Do diretório `hello`, rode `go run .` várias vezes. Uma sequência possível do tutorial é esta.

```text
$ go run .
Great to see you, Gladys!

$ go run .
Hi, Gladys. Welcome!

$ go run .
Hail, Gladys! Well met!
```

Sorteios consecutivos podem coincidir. Ver uma frase repetida não prova que o programa tem defeito.

## O que vale a pena testar

Um teste que exige sempre a primeira saudação falharia ao receber outra frase válida. Prefira verificar propriedades que todas as respostas precisam cumprir. O nome deve aparecer, a string precisa ter conteúdo e o erro deve ser nulo para um nome válido.

## Exercício

Adicione `"Good to see you, %v!"` ao slice. Precisa trocar o limite de `Intn`? Não. A função usa `len` e passa a escolher entre quatro opções. Se o programa tivesse o número três escrito diretamente, a frase nova nunca seria escolhida.
