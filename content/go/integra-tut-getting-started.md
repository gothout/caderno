Neste tutorial, você vai ter uma breve introdução à programação em Go. Ao longo do caminho, vai aprender a fazer o seguinte.

- Instalar o Go, caso ainda não tenha instalado.
- Escrever um programa simples de “Olá, mundo”.
- Usar o comando `go` para executar seu código.
- Encontrar pacotes que você pode usar no próprio código com a ferramenta de busca de pacotes do Go.
- Chamar funções de um módulo externo.

> **Nota** — Para ver outros tutoriais, consulte [Tutoriais](https://go.dev/doc/tutorial/).

<a name="prerequisites"></a>
## Pré-requisitos

- **Alguma experiência com programação.** O código aqui é bem simples. Mesmo assim, ajuda ter uma noção de como funcionam as funções.
- **Uma ferramenta para editar o código.** Qualquer editor de texto que você já tenha serve. A maioria oferece bom suporte a Go. Entre os mais populares estão VS Code (gratuito), GoLand (pago) e Vim (gratuito).
- **Um terminal de comandos.** O Go funciona bem em qualquer terminal no Linux e no Mac. No Windows, você pode usar o PowerShell ou o cmd.

<a name="install"></a>
## Instale o Go

Basta seguir as etapas em [Download e instalação](https://go.dev/doc/install).

<a name="code"></a>
## Escreva um pouco de código

Comece pelo “Hello, World”.

1. Abra um terminal e use `cd` para ir para a sua pasta pessoal.

   No Linux ou no Mac, faça assim.

   ```shell
   cd
   ```

   <!-- fala: Digite cê dê, sem argumentos. -->

   No Windows, use este comando.

   ```shell
   cd %HOMEPATH%
   ```

   <!-- fala: No prompt do Windows, digite cê dê, um espaço e a variável Home Path entre sinais de porcentagem. -->

2. Crie uma pasta chamada `hello` para o seu primeiro código-fonte em Go.

   Você pode usar estes comandos, por exemplo.

   ```shell
   mkdir hello
   cd hello
   ```

   <!-- fala: Use mkdir hello para criar a pasta. Depois, cê dê hello para entrar nela. -->

3. Ative o controle das dependências do seu código.

   Quando o código importa pacotes de outros módulos, você gerencia essas dependências por meio do módulo do próprio código. O arquivo `go.mod` define o módulo e registra quais módulos fornecem esses pacotes. Esse arquivo acompanha o código, inclusive no repositório de código-fonte.

   Para criar o `go.mod` e começar a controlar as dependências, execute [`go mod init`](https://go.dev/ref/mod#go-mod-init) com o nome do módulo em que o código vai ficar. Esse nome é o *module path*, o caminho do módulo.

   Em um projeto real, o caminho do módulo costuma ser o endereço do repositório onde o código-fonte vai ficar. Um exemplo seria `github.com/mymodule`. Se você pretende publicar o módulo para outras pessoas usarem, o caminho *precisa* indicar um local de onde as ferramentas do Go possam baixá-lo. Para saber mais sobre como dar nome a um módulo com o *module path*, consulte [Como gerenciar dependências](https://go.dev/doc/modules/managing-dependencies#naming_module).

   Para este tutorial, use apenas `example/hello`.

   ```shell
   $ go mod init example/hello
   go: creating new go.mod: module example/hello
   ```

   <!-- fala: Execute go mod init example barra hello. O Go confirma que criou um novo arquivo go ponto mod para esse módulo. -->

4. No editor de texto, crie um arquivo chamado `hello.go` para escrever seu código.

5. Cole o código abaixo em `hello.go` e salve o arquivo.

   ```go
   package main

   import "fmt"

   func main() {
       fmt.Println("Hello, World!")
   }
   ```

   <!-- fala: A primeira linha declara o pacote main. A seguir, importamos o pacote éfe eme tê. Dentro da função main, a chamada Print line escreve Hello, World, com ponto de exclamação, e pula uma linha. -->

   Esse é seu código em Go. Veja o que você fez nele.

   - Declarou o pacote `main`. Um pacote é uma forma de agrupar funções e reúne os arquivos de uma mesma pasta.
   - Importou o conhecido [pacote `fmt`](https://pkg.go.dev/fmt/), que contém funções para formatar texto e, entre outras coisas, imprimi-lo no console. Ele faz parte da [biblioteca padrão](https://pkg.go.dev/std) que você recebeu ao instalar o Go.
   - Implementou uma função `main` para imprimir uma mensagem no console. Quando você executa o pacote `main`, o Go chama por padrão a função `main`.

6. Execute o código para ver a saudação.

   ```shell
   $ go run .
   Hello, World!
   ```

   <!-- fala: No terminal, digite go run, um espaço e um ponto. O programa escreve Hello, World! -->

   O comando [`go run`](https://go.dev/cmd/go/#hdr-Compile_and_run_Go_program) é um dos vários comandos `go` que você vai usar no dia a dia. Para listar os outros, execute o comando abaixo.

   ```shell
   $ go help
   ```

   <!-- fala: Digite go help para ver a ajuda e a lista de comandos. -->

<a name="call"></a>
## Chame o código de um pacote externo

Quando precisar fazer algo que outra pessoa talvez já tenha implementado, procure um pacote com funções que você possa usar no seu código.

1. Torne a mensagem exibida um pouco mais interessante usando uma função de um módulo externo.

   1. Acesse o site pkg.go.dev e [pesquise por um pacote chamado “quote”](https://pkg.go.dev/search?q=quote).
   2. Nos resultados da busca, localize a versão 1 do pacote `rsc.io/quote` e clique nela. Ela deve aparecer entre as outras versões principais, em **Other major versions**, na página de `rsc.io/quote/v4`.
   3. Na seção **Documentation**, em **Index**, observe a lista de funções que você pode chamar no código. Você vai usar a função `Go`.
   4. No topo da página, repare que o pacote `quote` faz parte do módulo `rsc.io/quote`.

   Você pode usar o site pkg.go.dev para encontrar módulos publicados cujos pacotes ofereçam funções úteis para o seu código. Os pacotes são publicados em módulos, como `rsc.io/quote`, para que outras pessoas possam usá-los. Com o tempo, surgem versões melhores dos módulos e você pode atualizar o código para aproveitá-las.

2. No código Go, importe o pacote `rsc.io/quote` e acrescente uma chamada à função `Go` dele.

   Depois de incluir o novo `import` e a chamada a `quote.Go()`, seu código deve ficar assim.

   ```go
   package main

   import "fmt"

   import "rsc.io/quote"

   func main() {
       fmt.Println(quote.Go())
   }
   ```

   <!-- fala: O pacote continua sendo main. Além de éfe eme tê, importe érre ésse cê ponto í ó barra quote. Na função main, passe a chamada quote ponto Go, sem argumentos, para Print line. Assim, em vez de imprimir o texto fixo, o programa imprime a frase que a função devolver. -->

3. Registre os novos requisitos de módulos e as somas de verificação.

   O Go vai incluir o módulo `quote` como dependência obrigatória e criar um arquivo `go.sum` para autenticar o módulo. Para saber mais, consulte [Autenticação de módulos](https://go.dev/ref/mod#authenticating) na referência de módulos do Go.

   ```shell
   $ go mod tidy
   go: finding module for package rsc.io/quote
   go: found rsc.io/quote in rsc.io/quote v1.5.2
   ```

   <!-- fala: Execute go mod tidy. O Go informa que está procurando um módulo para o pacote érre ésse cê ponto í ó barra quote. Em seguida, confirma que encontrou o pacote nesse módulo, na versão um ponto cinco ponto dois. -->

4. Execute o código para ver a mensagem gerada pela função que você está chamando.

   ```shell
   $ go run .
   Don't communicate by sharing memory, share memory by communicating.
   ```

   <!-- fala: Execute go run, espaço, ponto. A frase em inglês traz uma ideia sobre concorrência. Em português, ela diz assim. Em vez de se comunicar compartilhando memória, compartilhe memória por meio da comunicação. -->

   Repare que o código chama a função `Go` e imprime um jogo de palavras sobre comunicação.

   Quando você executou `go mod tidy`, o comando localizou e baixou o módulo `rsc.io/quote`, que contém o pacote importado. Por padrão, ele baixou a versão mais recente, que no exemplo é a v1.5.2.

<a name="write-more"></a>
## Escreva mais código

Com esta introdução rápida, você instalou o Go e aprendeu alguns fundamentos. Para escrever mais código em outro tutorial, confira [Crie um módulo em Go](https://go.dev/doc/tutorial/create-module).
