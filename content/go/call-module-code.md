A função `Hello` já existe. Agora vamos criar um programa independente que a chama. A dificuldade é que o endereço `example.com/greetings` ainda não aponta para um módulo publicado.

## Crie a segunda pasta

Comece dentro de `projeto-saudacoes/greetings`.

```bash
cd ..
mkdir hello
cd hello
go mod init example.com/hello
```

As pastas `hello` e `greetings` ficam lado a lado. Cada uma possui seu próprio `go.mod`. Isso permite desenvolver e versionar a aplicação e a biblioteca separadamente.

## Importe a biblioteca pelo nome

Crie `hello.go` dentro de `hello`.

```go
package main

import (
    "fmt"

    "example.com/greetings"
)

func main() {
    // Get a greeting message and print it.
    message := greetings.Hello("Gladys")
    fmt.Println(message)
}
```

O import usa o caminho do módulo declarado no capítulo anterior. No corpo da função, `greetings.Hello` passa o nome Gladys e recebe uma mensagem pronta. O comando `fmt.Println` mostra a resposta para a pessoa que executou o programa.

## Resolva o caminho local

Uma diretiva `replace` substitui a origem do módulo durante o desenvolvimento. O caminho relativo parte da pasta em que está o `go.mod` da aplicação.

```bash
go mod edit -replace example.com/greetings=../greetings
go mod tidy
go run .
```

O comando `tidy` procura os imports usados e registra as dependências necessárias. O arquivo recebe uma diretiva `require` para `example.com/greetings`. A versão provisória com zeros representa a dependência atendida pelo diretório local.

O programa deve mostrar a mensagem do tutorial.

```text
$ go run .
Hi, Gladys. Welcome!
```

## Confira a origem

```bash
go list -m all
```

Procure uma indicação de substituição para `../greetings`. Se o comando não encontrar a pasta, confirme se ela está no mesmo nível de `hello` e se o arquivo `greetings/go.mod` começa com o caminho esperado.

## Exercício

Altere o nome dentro da chamada para o seu e rode `go run .`. É preciso recompilar a biblioteca à mão? Não. O comando examina os pacotes necessários e reaproveita ou recompila o que for preciso.
