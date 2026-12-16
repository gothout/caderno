Agora a aplicação quer cumprimentar Gladys, Samantha e Darrin na mesma chamada. Quem usa `Hello` para uma única pessoa deve poder continuar usando a função sem mudar o código.

## Preserve o contrato existente

Acrescente outra função, `Hellos`, em `greetings/greetings.go`. O arquivo completo do exercício fica assim.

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

// Hellos returns a map that associates each of the named people
// with a greeting message.
func Hellos(names []string) (map[string]string, error) {
    // A map to associate names with messages.
    messages := make(map[string]string)
    // Loop through the received slice of names, calling
    // the Hello function to get a message for each name.
    for _, name := range names {
        message, err := Hello(name)
        if err != nil {
            return nil, err
        }
        // In the map, associate the retrieved message with
        // the name.
        messages[name] = message
    }
    return messages, nil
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

    // Return one of the message formats selected at random.
    return formats[rand.Intn(len(formats))]
}
```

`Hellos` recebe um slice de nomes e cria um **map**, uma coleção que associa cada nome à sua mensagem. O `make` prepara o map para escrita. A cada volta, `range` fornece posição e nome. A posição é descartada com `_`.

A função reaproveita `Hello` para validar o nome e escolher a saudação. Se algum nome for vazio, o código retorna `nil` e o erro logo naquele momento. A aplicação não recebe resultados parciais.

## Use o resultado

Em `hello/hello.go`, substitua a chamada de uma pessoa pela chamada em grupo.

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

    // A slice of names.
    names := []string{"Gladys", "Samantha", "Darrin"}

    // Request greeting messages for the names.
    messages, err := greetings.Hellos(names)
    if err != nil {
        log.Fatal(err)
    }
    // If no error was returned, print the returned map of
    // messages to the console.
    fmt.Println(messages)
}
```

Execute `go run .` na pasta da aplicação. Uma saída possível é a seguinte.

```text
$ go run .
map[Darrin:Hail, Darrin! Well met! Gladys:Hi, Gladys. Welcome! Samantha:Hail, Samantha! Well met!]
```

A representação impressa por `fmt` pode mostrar as chaves ordenadas. Um laço `range` diretamente sobre o map não garante a ordem de visita. Para exibir os nomes na ordem original, percorra o slice de entrada e consulte o map usando cada nome.

## Exercício e solução

O que acontece com `[]string{"Bia", "Bia"}`? As duas chamadas são feitas, mas a segunda gravação usa a mesma chave da primeira. Ao final há uma entrada. Se o requisito fosse conservar uma mensagem para cada ocorrência, um slice de resultados seria uma escolha mais adequada.

Teste também uma lista vazia e uma lista contendo uma string vazia. Na primeira, a função cria um map vazio e termina sem erro. Na segunda, a validação de `Hello` interrompe o processamento.
