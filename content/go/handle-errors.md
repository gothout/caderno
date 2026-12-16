A chamada `Hello("")` produz uma frase sem nome. A biblioteca consegue reconhecer a entrada inválida. A aplicação sabe como explicar o problema à pessoa que está usando o programa. Vamos separar essas responsabilidades.

## Retorne um erro na biblioteca

Substitua o conteúdo de `greetings/greetings.go`.

```go
package greetings

import (
    "errors"
    "fmt"
)

// Hello returns a greeting for the named person.
func Hello(name string) (string, error) {
    // If no name was given, return an error with a message.
    if name == "" {
        return "", errors.New("empty name")
    }

    // If a name was received, return a value that embeds the name
    // in a greeting message.
    message := fmt.Sprintf("Hi, %v. Welcome!", name)
    return message, nil
}
```

A assinatura agora retorna uma string e um `error`. `errors.New` cria um erro com uma mensagem curta. Quando a função recebe o nome vazio, devolve texto vazio e o erro. Quando recebe um nome válido, devolve a saudação e `nil`.

A alteração do retorno muda o contrato da função. Quem já usa a biblioteca precisa ajustar a chamada.

## Trate a resposta na aplicação

Atualize `hello/hello.go`. O exemplo envia um nome vazio de propósito.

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
    message, err := greetings.Hello("")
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

A variável `err` recebe o segundo resultado. O teste `err != nil` verifica se houve falha. O prefixo escolhido em `log.SetPrefix` identifica a aplicação. `log.SetFlags(0)` retira os detalhes automáticos do log para tornar a demonstração mais simples.

A chamada `log.Fatal` imprime o erro e encerra o processo com falha. Essa é uma decisão do programa de terminal. Colocá-la na biblioteca impediria que um servidor, por exemplo, transformasse o mesmo erro em uma resposta HTTP. A saída imediata também não executa chamadas adiadas com `defer`.

## Observe o resultado

Na pasta `hello`, rode `go run .`.

```text
$ go run .
greetings: empty name
exit status 1
```

Troque o argumento para `"Gladys"` e execute mais uma vez. Agora a chamada deve alcançar `fmt.Println(message)`.

## Exercício com solução

Um nome formado apenas por espaços ainda passa pela validação. Para rejeitá-lo, acrescente `"strings"` aos imports da biblioteca e execute `name = strings.TrimSpace(name)` antes do teste de vazio. Isso também remove espaços nas pontas de nomes válidos. Para continuar com os exemplos originais, guarde essa mudança em uma cópia de estudo.
