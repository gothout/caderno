Nas últimas alterações no código do módulo, você vai permitir que uma única chamada peça saudações para várias pessoas. Em outras palavras, a entrada vai ter vários valores, e você vai associar cada um deles a um valor em uma saída que também contém vários resultados. Para isso, precisa passar um conjunto de nomes a uma função capaz de devolver uma saudação para cada um deles.

> **Nota** — Este tópico faz parte de um tutorial em várias etapas que começa com [Crie um módulo em Go](https://go.dev/doc/tutorial/create-module).

Mas há um detalhe. Se você trocasse o parâmetro da função `Hello` para receber um conjunto de nomes em vez de um nome só, mudaria a assinatura da função. Imagine que você já tivesse publicado o módulo `example.com/greetings` e que outras pessoas já tivessem escrito código que chama `Hello`. A alteração quebraria os programas delas.

Nessa situação, é melhor escrever uma função com outro nome. A nova função vai receber vários nomes de uma vez. Assim, você preserva a função antiga e mantém a compatibilidade com as versões anteriores.

1. Em `greetings/greetings.go`, altere o código para que fique como no exemplo.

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

   <!-- fala: O pacote greetings mantém as funções anteriores. Hello verifica se o nome está vazio, trata o erro e monta uma saudação com um dos três formatos que random Format sorteia. A novidade é Hellos, no plural. Ela recebe um slice de strings e devolve um map de strings para strings, além de um erro. Crie o map messages com make. Use for e range para percorrer os nomes. Ignore o índice e chame Hello com cada nome. Se receber um erro, interrompa a função e devolva nil junto com esse erro. Caso contrário, guarde a mensagem no map, usando o nome como chave. Quando o laço terminar, devolva o map preenchido e nil. -->

   Observe as mudanças.

   - Você acrescentou a função `Hellos`, que recebe como parâmetro um slice de nomes em vez de um único nome. Um dos tipos de retorno também muda de `string` para `map`. Assim, a função pode retornar a associação entre nomes e saudações.
   - Fez a nova função `Hellos` chamar a função `Hello` que já existia. Isso reduz a duplicação de código e mantém as duas funções disponíveis.
   - Criou um map chamado `messages` para associar cada nome recebido, a chave, a uma mensagem gerada, o valor.

     Em Go, a sintaxe para inicializar um map é `make(map[key-type]value-type)`. A função `Hellos` retorna esse map a quem fez a chamada. Para saber mais sobre maps, consulte [Maps de Go em ação](https://go.dev/blog/maps), no blog do Go.

   - Percorreu os nomes recebidos pela função, verificou se cada um tinha um valor não vazio e associou uma mensagem a cada nome.

     Nesse laço `for`, `range` devolve dois valores, o índice do item atual e uma cópia do valor desse item. Como o índice não é necessário, você o ignora usando o *blank identifier* do Go, representado pelo sublinhado `_`. Saiba mais em [O identificador em branco](https://go.dev/doc/effective_go#blank), no Effective Go.

2. No código de `hello/hello.go` que faz a chamada, passe um slice de nomes e imprima o conteúdo do map de nomes e mensagens que você receber de volta.

   Altere `hello.go` para que fique assim.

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

   <!-- fala: A função main continua configurando o prefixo e as opções do log. Crie o slice names com Gladys, Samantha e Darrin. Chame greetings ponto Hellos com esse slice e guarde os retornos em messages e err. Se err for diferente de nil, log ponto Fatal mostra o erro e encerra a execução. Do contrário, Print line exibe o map de mensagens. -->

   Com essas mudanças, você fez o seguinte.

   - Criou a variável `names`, um slice que contém três nomes.
   - Passou a variável `names` como argumento para a função `Hellos`.

3. No terminal, entre na pasta onde está o arquivo `hello/hello.go` e use `go run` para confirmar que o código funciona. A saída deve ser uma representação em texto do map que associa nomes e mensagens, parecida com esta.

   ```shell
   $ go run .
   map[Darrin:Hail, Darrin! Well met! Gladys:Hi, Gladys. Welcome! Samantha:Hail, Samantha! Well met!]
   ```

   <!-- fala: Execute go run, espaço, ponto. No exemplo, o map mostra a chave Darrin com a mensagem “Salve, Darrin! Que bom encontrar você!”. A chave Gladys recebe “Oi, Gladys. Boas-vindas!”. E a chave Samantha recebe a mesma forma de saudação de Darrin, agora com o nome dela. Os textos originais aparecem em inglês. -->

Neste tópico, você conheceu os maps para representar pares de nome e valor. Também aprendeu uma forma de manter a compatibilidade com versões anteriores quando precisa acrescentar ou alterar uma funcionalidade em um módulo. Você pode implementar uma nova função. Para saber mais, consulte [Como manter seus módulos compatíveis](https://go.dev/blog/module-compatibility).

A seguir, você vai usar os recursos que já vêm com o Go para criar um teste unitário do seu código.

[← Retorne uma saudação aleatória](https://go.dev/doc/tutorial/random-greeting) · [Adicione um teste →](https://go.dev/doc/tutorial/add-a-test)
