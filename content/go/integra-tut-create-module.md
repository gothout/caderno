Esta é a primeira parte de um tutorial que apresenta alguns recursos fundamentais da linguagem Go. Se você acabou de começar, vale a pena conferir o [tutorial Primeiros passos com Go](https://go.dev/doc/tutorial/getting-started). Lá você conhece o comando `go`, os módulos do Go e um exemplo de código bem simples.

Neste tutorial, você vai criar dois módulos. O primeiro é uma biblioteca que outras bibliotecas ou aplicações podem importar. O segundo é uma aplicação que chama o código do primeiro.

O tutorial se divide em sete tópicos curtos. Cada um mostra uma parte diferente da linguagem.

1. **Crie um módulo.** Escreva um pequeno módulo com funções que você pode chamar a partir de outro módulo.
2. [Chame seu código a partir de outro módulo](https://go.dev/doc/tutorial/call-module-code). Importe e use o módulo que acabou de criar.
3. [Retorne e trate um erro](https://go.dev/doc/tutorial/handle-errors). Acrescente um tratamento de erros simples.
4. [Retorne uma saudação aleatória](https://go.dev/doc/tutorial/random-greeting). Trabalhe com dados em *slices*, que funcionam como arrays de tamanho dinâmico em Go.
5. [Retorne saudações para várias pessoas](https://go.dev/doc/tutorial/greetings-multiple-people). Armazene pares de chave e valor em um *map*.
6. [Adicione um teste](https://go.dev/doc/tutorial/add-a-test). Teste o código com os recursos de teste unitário que já vêm com o Go.
7. [Compile e instale a aplicação](https://go.dev/doc/tutorial/compile-install). Compile e instale o código na sua máquina.

> **Nota** — Para ver outros tutoriais, consulte [Tutoriais](https://go.dev/doc/tutorial/).

<a name="prerequisites"></a>
## Pré-requisitos

- **Alguma experiência com programação.** O código é bem simples, mas ajuda saber um pouco sobre funções, laços de repetição e arrays.
- **Go.** Recomendamos usar a versão mais recente do Go para acompanhar o tutorial. Consulte as instruções em [Instalação do Go](https://go.dev/doc/install).
- **Uma ferramenta para editar o código.** Qualquer editor de texto que você já tenha serve. A maioria oferece bom suporte a Go. Entre os mais populares estão VS Code (gratuito), GoLand (pago) e Vim (gratuito).
- **Um terminal de comandos.** O Go funciona bem em qualquer terminal no Linux e no Mac. No Windows, você pode usar o PowerShell ou o cmd.

<a name="start"></a>
## Comece um módulo que outras pessoas possam usar

O primeiro passo é criar um módulo Go. Um módulo reúne um ou mais pacotes relacionados que oferecem um conjunto bem definido de funções úteis. Imagine que você crie um módulo com pacotes de funções para análise financeira. Quem desenvolve aplicações financeiras poderá aproveitar seu trabalho. Para saber mais, consulte [Como desenvolver e publicar módulos](https://go.dev/doc/modules/developing).

O código Go é organizado em pacotes, e os pacotes são agrupados em módulos. Seu módulo especifica as dependências necessárias para executar o código, inclusive a versão do Go e os outros módulos exigidos.

À medida que acrescenta ou aprimora funcionalidades, você publica novas versões do módulo. Quem escreve código que chama as funções do seu módulo pode importar os pacotes atualizados e testar a nova versão antes de colocá-la em produção.

1. Abra um terminal e use `cd` para ir à sua pasta pessoal.

   No Linux ou no Mac, use o comando abaixo.

   ```shell
   cd
   ```

   <!-- fala: Digite cê dê, sem argumentos. -->

   No Windows, faça assim.

   ```shell
   cd %HOMEPATH%
   ```

   <!-- fala: No prompt do Windows, digite cê dê, espaço, e a variável Home Path entre sinais de porcentagem. -->

2. Crie uma pasta chamada `greetings` para guardar o código-fonte do seu módulo Go.

   Na sua pasta pessoal, por exemplo, use estes comandos.

   ```shell
   mkdir greetings
   cd greetings
   ```

   <!-- fala: Execute mkdir greetings para criar a pasta e, depois, cê dê greetings para entrar nela. -->

3. Inicie o módulo com o [comando `go mod init`](https://go.dev/ref/mod#go-mod-init).

   Execute `go mod init` e passe o caminho do módulo. Aqui, use `example.com/greetings`. Se você publicar um módulo, esse caminho precisa indicar de onde as ferramentas do Go podem baixá-lo. Em geral, esse local é o repositório do seu código. Para entender como dar nome ao módulo com esse caminho, consulte [Como gerenciar dependências](https://go.dev/doc/modules/managing-dependencies#naming_module).

   ```shell
   $ go mod init example.com/greetings
   go: creating new go.mod: module example.com/greetings
   ```

   <!-- fala: Execute go mod init example ponto com barra greetings. O Go avisa que criou um novo arquivo go ponto mod para o módulo. -->

   O comando `go mod init` cria um arquivo `go.mod` para controlar as dependências do seu código. Por enquanto, ele contém apenas o nome do módulo e a versão do Go compatível com o código. À medida que você acrescentar dependências, o `go.mod` vai listar as versões de que seu código depende. Isso mantém os builds reproduzíveis e permite controlar diretamente quais versões dos módulos usar.

4. No editor de texto, crie um arquivo chamado `greetings.go` para escrever o código.

5. Cole o código a seguir em `greetings.go` e salve o arquivo.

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

   <!-- fala: Declare o pacote greetings e importe éfe eme tê. A função Hello recebe o nome como string e também devolve uma string. Dentro da função, ésse print éfe encaixa o nome onde aparece porcentagem vê, entre a saudação Hi e a mensagem Welcome. Guarde o resultado em message e devolva essa variável com return. -->

   Esse é o primeiro código do módulo. Ele retorna uma saudação a quem a solicitar. Na próxima etapa, você vai escrever o código que chama essa função.

   Veja o que você fez aqui.

   - Declarou o pacote `greetings` para reunir funções relacionadas.
   - Implementou uma função `Hello` que retorna a saudação. Ela recebe o parâmetro `name`, do tipo `string`, e também retorna uma `string`.

     Em Go, se o nome de uma função começa com letra maiúscula, funções de outros pacotes podem chamá-la. Dizemos que é um *nome exportado*. Saiba mais em [Nomes exportados](https://go.dev/tour/basics/3), no Tour de Go.

     ![Em func Hello(name string) string, func declara a função, Hello é o nome, name é um parâmetro do tipo string e a última string indica o tipo de retorno.](./biblioteca/go/images/function-syntax.png)

   - Declarou uma variável `message` para guardar a saudação. Em Go, o operador `:=` é um atalho para declarar e inicializar uma variável na mesma linha. O Go usa o valor à direita para determinar o tipo da variável. Na forma mais extensa, você poderia ter escrito o seguinte.

     ```go
     var message string
     message = fmt.Sprintf("Hi, %v. Welcome!", name)
     ```

     <!-- fala: Na primeira linha, var message string declara a variável com tipo explícito. Na segunda, o sinal de igual atribui a message o resultado da mesma chamada de formatação com o nome recebido. -->

   - Usou a [função `Sprintf`](https://pkg.go.dev/fmt/#Sprintf) do pacote `fmt` para montar a saudação. O primeiro argumento é uma string de formatação. `Sprintf` substitui o marcador de formato `%v` pelo valor do parâmetro `name`. A inserção desse valor completa o texto da saudação.
   - Retornou a quem chamou a função o texto formatado da saudação.

Na próxima etapa, você vai chamar essa função a partir de outro módulo.

[Chame seu código a partir de outro módulo →](https://go.dev/doc/tutorial/call-module-code)
