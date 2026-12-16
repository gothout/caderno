Tratar erros é essencial para escrever código robusto. Nesta seção, você vai acrescentar um pouco de código para que o módulo `greetings` retorne um erro e, em seguida, vai tratar esse erro na aplicação que faz a chamada.

> **Nota** — Este tópico faz parte de um tutorial em várias etapas que começa com [Crie um módulo em Go](https://go.dev/doc/tutorial/create-module).

1. Acrescente as mudanças abaixo a `greetings/greetings.go`.

   Não faz sentido devolver uma saudação se você não sabe a quem cumprimentar. Se o nome estiver vazio, retorne um erro a quem chamou a função. Copie o código a seguir para `greetings.go` e salve o arquivo.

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

   <!-- fala: No pacote greetings, importe errors e éfe eme tê. Agora, Hello recebe uma string chamada name e devolve um par, uma string e um erro. Se name for uma string vazia, devolva uma string vazia junto com o resultado de errors ponto New, com a mensagem em inglês empty name. Caso contrário, use ésse print éfe para montar a saudação com o nome, e retorne a mensagem junto com nil. -->

   Veja o que mudou.

   - A função agora retorna dois valores, um `string` e um `error`. O código que fez a chamada vai conferir o segundo valor para descobrir se houve algum erro. Qualquer função em Go pode retornar vários valores. Para saber mais, consulte [Effective Go](https://go.dev/doc/effective_go#multiple-returns).
   - Você importou o pacote `errors` da biblioteca padrão do Go para usar a [função `errors.New`](https://pkg.go.dev/errors/#example-New).
   - Acrescentou uma instrução `if` para verificar se o pedido é inválido, ou seja, se há uma string vazia onde deveria estar o nome. Nesse caso, a função retorna um erro. A função `errors.New` devolve um `error` que contém a mensagem que você escreveu.
   - Em caso de sucesso, incluiu `nil` como segundo valor do retorno. Aqui, `nil` indica a ausência de erro. Assim, quem fez a chamada consegue saber que a função deu certo.

2. No arquivo `hello/hello.go`, trate o erro que a função `Hello` agora devolve junto com o resultado normal.

   Cole o código abaixo em `hello.go`.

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

   <!-- fala: No pacote main, importe éfe eme tê, log e o pacote greetings. Em main, use log ponto Set Prefix para iniciar as mensagens com greetings, dois pontos e um espaço. Passe zero para Set Flags. Chame greetings ponto Hello com uma string vazia e guarde os dois retornos em message e err. Se err for diferente de nil, chame log ponto Fatal com o erro. Se não houver erro, imprima message com Print line. -->

   Veja o que esse código faz.

   - Configura o [pacote `log`](https://pkg.go.dev/log/) para imprimir o nome do comando (`"greetings: "`) no início das mensagens de log, sem a data, a hora ou informações do arquivo de origem.
   - Atribui os dois valores retornados por `Hello`, inclusive o `error`, a variáveis.
   - Troca o nome de Gladys por uma string vazia no argumento de `Hello` para você experimentar o tratamento de erros.
   - Verifica se o valor de `error` é diferente de `nil`. Nesse caso, não faz sentido continuar.
   - Usa funções do pacote `log` da biblioteca padrão para exibir informações sobre o erro. Se ocorrer um erro, a [função `Fatal`](https://pkg.go.dev/log?tab=doc#Fatal) do pacote `log` imprime a mensagem e encerra o programa.

3. No terminal, dentro da pasta `hello`, execute `hello.go` para confirmar que o código funciona. Agora que você passa um nome vazio, vai receber um erro.

   ```shell
   $ go run .
   greetings: empty name
   exit status 1
   ```

   <!-- fala: Digite go run, espaço, ponto. Aparece o prefixo greetings, seguido de empty name, que significa nome vazio. O processo termina com código de saída um. -->

Essa é uma forma comum de tratar erros em Go. A função retorna um erro como valor para que quem fez a chamada possa verificá-lo.

A seguir, você vai usar um slice de Go para devolver uma saudação escolhida ao acaso.

[← Chame seu código a partir de outro módulo](https://go.dev/doc/tutorial/call-module-code) · [Retorne uma saudação aleatória →](https://go.dev/doc/tutorial/random-greeting)
