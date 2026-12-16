Você conseguiu deixar o código estável. Muito bem! Agora acrescente um teste. Testar o código durante o desenvolvimento pode revelar bugs que aparecem à medida que você faz alterações. Neste tópico, você vai acrescentar um teste para a função `Hello`.

> **Nota** — Este tópico faz parte de um tutorial em várias etapas que começa com [Crie um módulo em Go](https://go.dev/doc/tutorial/create-module).

O suporte nativo do Go a testes unitários facilita testar o código enquanto você avança. Em particular, com as convenções de nomes, o pacote `testing` do Go e o comando `go test`, você consegue escrever e executar testes rapidamente.

1. Na pasta `greetings`, crie um arquivo chamado `greetings_test.go`.

   O final `_test.go` no nome do arquivo informa ao comando `go test` que ele contém funções de teste.

2. Cole o código abaixo em `greetings_test.go` e salve o arquivo.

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

   <!-- fala: No pacote greetings, importe testing e regexp. As duas funções recebem um ponteiro para testing ponto T. Em Test Hello Name, defina o nome Gladys e compile uma expressão regular com limites de palavra dos dois lados do nome. Chame Hello com Gladys. Se a expressão não encontrar o nome na mensagem ou se houver um erro, registre com Error éfe o resultado e o padrão esperado. Em Test Hello Empty, chame Hello com uma string vazia. Se a mensagem não for vazia ou se o erro for nil, registre a falha. Esperávamos uma mensagem vazia e um erro. -->

   Nesse código, você fez o seguinte.

   - Implementou as funções de teste no mesmo pacote do código que está testando.
   - Criou duas funções para testar `greetings.Hello`. Os nomes das funções de teste seguem a forma `TestName`, em que `Name` diz algo sobre o teste específico. Além disso, cada função de teste recebe como parâmetro um ponteiro para o [tipo `testing.T`](https://pkg.go.dev/testing/#T) do pacote `testing`. Você usa os métodos desse parâmetro para comunicar os resultados e registrar mensagens durante o teste.
   - Implementou dois testes.

     - `TestHelloName` chama a função `Hello` com um valor de `name` que deve permitir que ela devolva uma mensagem válida. Se a chamada retornar um erro ou uma resposta inesperada, ou seja, uma mensagem que não inclua o nome informado, você usa o [método `Errorf`](https://pkg.go.dev/testing/#T.Errorf) do parâmetro `t` para imprimir uma mensagem no console.
     - `TestHelloEmpty` chama a função `Hello` com uma string vazia. A finalidade do teste é confirmar que o tratamento de erros funciona. Se a chamada devolver uma string que não esteja vazia ou não retornar erro algum, você usa o [método `Errorf`](https://pkg.go.dev/testing/#T.Errorf) do parâmetro `t` para imprimir uma mensagem no console.

3. No terminal, dentro da pasta `greetings`, use o [comando `go test`](https://go.dev/cmd/go/#hdr-Test_packages) para executar o teste.

   O comando `go test` executa as funções de teste, cujos nomes começam com `Test`, nos arquivos de teste, cujos nomes terminam em `_test.go`. Você pode acrescentar a flag `-v` para obter uma saída detalhada com a lista de todos os testes e seus resultados.

   Os testes devem passar.

   ```shell
   $ go test
   PASS
   ok      example.com/greetings   0.364s

   $ go test -v
   === RUN   TestHelloName
   --- PASS: TestHelloName (0.00s)
   === RUN   TestHelloEmpty
   --- PASS: TestHelloEmpty (0.00s)
   PASS
   ok      example.com/greetings   0.372s
   ```

   <!-- fala: Na primeira execução, go test mostra PASS e confirma o sucesso do pacote greetings em trezentos e sessenta e quatro milissegundos. Depois, go test com a opção hífen vê mostra cada teste. Test Hello Name passa e Test Hello Empty também. No exemplo, o pacote termina com sucesso em trezentos e setenta e dois milissegundos. -->

4. Provoque um defeito na função `greetings.Hello` para observar um teste falhar.

   A função de teste `TestHelloName` verifica se o valor retornado contém o nome que você forneceu como parâmetro a `Hello`. Para observar o resultado de um teste com falha, altere `greetings.Hello` de forma que ela deixe de incluir o nome.

   Em `greetings/greetings.go`, substitua a função `Hello` pelo código abaixo. Repare nas linhas que alteram o valor retornado pela função, como se o argumento `name` tivesse sido removido sem querer.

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

   <!-- fala: A verificação de nome vazio e seu retorno de erro continuam iguais. Agora, a linha com ésse print éfe e o argumento name vira um comentário. No lugar dela, chame ésse print, sem o éfe final, passando apenas o resultado de random Format. A função devolve o texto do formato e nil, sem encaixar o nome. -->

5. No terminal, dentro da pasta `greetings`, execute `go test` para rodar o teste.

   Desta vez, use `go test` sem a flag `-v`. Só vão aparecer os resultados dos testes que falharam, o que pode ser útil quando há muitos testes. `TestHelloName` deve falhar. `TestHelloEmpty` continua passando.

   ```shell
   $ go test
   --- FAIL: TestHelloName (0.00s)
       greetings_test.go:15: Hello("Gladys") = "Hail, %v! Well met!", <nil>, want match for `\bGladys\b`, nil
   FAIL
   exit status 1
   FAIL    example.com/greetings   0.182s
   ```

   <!-- fala: Ao executar go test, a mensagem de falha aponta para Test Hello Name, na linha quinze do arquivo de teste. Hello recebeu Gladys e retornou uma saudação com o marcador porcentagem vê ainda no lugar do nome, e nenhum erro. O teste esperava encontrar a palavra Gladys na frase. O processo sai com código um e o pacote registra falha em cento e oitenta e dois milissegundos. -->

No próximo e último tópico, você vai aprender a compilar e instalar o código para executá-lo na sua máquina.

[← Retorne saudações para várias pessoas](https://go.dev/doc/tutorial/greetings-multiple-people) · [Compile e instale a aplicação →](https://go.dev/doc/tutorial/compile-install)
