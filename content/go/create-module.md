Vamos construir uma biblioteca de saudações que outro programa poderá importar. A biblioteca ficará em `greetings` e a aplicação chamadora em `hello`. Crie uma pasta nova para esta sequência, porque a introdução também usou o nome `hello`.

## Primeiro módulo

```bash
mkdir projeto-saudacoes
cd projeto-saudacoes
mkdir greetings
cd greetings
go mod init example.com/greetings
```

O **module path** é o caminho escolhido depois de `go mod init`. Ele será usado por quem importar o pacote. `example.com` é um domínio reservado para exemplos. No próximo capítulo vamos ensinar a aplicação a procurar o código no computador.

## O primeiro contrato da biblioteca

Salve em `greetings.go` o exemplo do tutorial oficial.

```go
package greetings

import "fmt"

// Hello returns a greeting for the named person.
func Hello(name string) string {
    // Return a greeting that embeds the name in a message.
    message := fmt.Sprintf("Hi, %v. Welcome!", name)
    return message
}
```

O nome do pacote é `greetings`. Ele será usado por outro programa, por isso não precisamos criar uma função `main` aqui. A inicial maiúscula de `Hello` disponibiliza a função para outros pacotes.

Leia a assinatura da esquerda para a direita. `name string` indica uma entrada de texto. O segundo `string` indica o tipo do resultado. Essa assinatura é o primeiro contrato que a biblioteca oferece.

## Construir a mensagem

`fmt.Sprintf` monta uma string. A primeira entrada descreve o formato. O marcador `%v` recebe o valor do argumento seguinte, neste caso o nome. A variável `message` armazena a mensagem até a instrução `return`.

A declaração curta também poderia ser escrita em duas linhas.

```go
var message string
message = fmt.Sprintf("Hi, %v. Welcome!", name)
```

## Verificação

```bash
go fmt ./...
go build ./...
go doc . Hello
```

Uma compilação sem mensagens de erro é suficiente nesta etapa. Um pacote de biblioteca não gera um aplicativo de terminal ao rodar esse build. `go doc` mostra a função e seu comentário.

## Experimento

Troque a mensagem por `"Olá, %v. Boas-vindas!"`. A assinatura muda? Não. A função continua recebendo e devolvendo uma string. Guarde a ideia e mantenha a versão original para comparar os resultados das próximas aulas.
