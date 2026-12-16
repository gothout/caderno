Nesta seção, você vai mudar o código para que ele varie a saudação a cada chamada, escolhendo uma entre várias mensagens predefinidas.

> **Nota** — Este tópico faz parte de um tutorial em várias etapas que começa com [Crie um módulo em Go](https://go.dev/doc/tutorial/create-module).

Para isso, você vai usar um *slice* de Go. Um slice é parecido com um array, mas seu tamanho pode mudar dinamicamente à medida que você adiciona e remove itens. É um dos tipos mais úteis do Go. Você vai criar um pequeno slice com três mensagens de saudação e fazer seu código retornar uma delas ao acaso. Para saber mais, leia [Slices em Go](https://go.dev/blog/slices-intro) no blog do Go.

1. Em `greetings/greetings.go`, altere o código para que fique como no exemplo a seguir.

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

   <!-- fala: No pacote greetings, adicione math barra rand aos imports de errors e éfe eme tê. Hello continua devolvendo o nome vazio e um erro se não receber o nome. Quando recebe, ela passa o resultado de random Format e o nome para ésse print éfe. Devolve a mensagem junto com nil. Agora olhe para random Format. O slice formats tem três saudações em inglês, todas com porcentagem vê onde entra o nome. A função Int n de rand sorteia um índice de zero até o tamanho do slice, sem incluir o limite superior. A função devolve o texto que está nessa posição. -->

   Confira as mudanças.

   - Você criou a função `randomFormat`, que devolve um formato de saudação escolhido ao acaso. Repare que `randomFormat` começa com uma letra minúscula. Por isso, só o código do próprio pacote pode acessá-la. A função não é exportada.
   - Em `randomFormat`, declarou o slice `formats`, com três formatos de mensagem. Ao declarar um slice, você deixa os colchetes sem o tamanho, como em `[]string`. Isso indica ao Go que o tamanho disponível no array que dá suporte ao slice pode variar dinamicamente.
   - Usou o [pacote `math/rand`](https://pkg.go.dev/math/rand/) para gerar um número aleatório e selecionar um item do slice.
   - Em `Hello`, chamou `randomFormat` para obter o formato da mensagem que será devolvida. Em seguida, usou esse formato e o valor de `name` para montar a mensagem.
   - Retornou a mensagem ou o erro, como já fazia.

2. Em `hello/hello.go`, altere o código para que fique como a seguir. A única mudança em `hello.go` é passar o nome de Gladys, ou outro nome de sua preferência, como argumento da chamada à função `Hello`.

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

   <!-- fala: A função main mantém o prefixo do log e a opção zero para as informações extras. Agora, a chamada a greetings ponto Hello recebe Gladys. Guarde os dois retornos em message e err. Se houver erro, log ponto Fatal imprime a mensagem e encerra a execução. Se tudo correr bem, Print line mostra a saudação. -->

3. No terminal, dentro da pasta `hello`, execute `hello.go` para confirmar que o código funciona. Rode o programa várias vezes e observe como a saudação muda.

   ```shell
   $ go run .
   Great to see you, Gladys!

   $ go run .
   Hi, Gladys. Welcome!

   $ go run .
   Hail, Gladys! Well met!
   ```

   <!-- fala: Execute go run, espaço, ponto, três vezes. Na primeira execução do exemplo, a mensagem em inglês diz “Que bom ver você, Gladys!”. Na segunda, “Oi, Gladys. Boas-vindas!”. Na terceira, “Salve, Gladys! Que bom encontrar você!”. O sorteio pode produzir outra sequência. -->

Na próxima etapa, você vai usar um slice para cumprimentar várias pessoas.

[← Retorne e trate um erro](https://go.dev/doc/tutorial/handle-errors) · [Retorne saudações para várias pessoas →](https://go.dev/doc/tutorial/greetings-multiple-people)
