Neste tutorial, você vai conhecer o básico dos workspaces de vários módulos em Go. Com eles, pode avisar ao comando `go` que está escrevendo código em vários módulos ao mesmo tempo. Assim fica fácil compilar e executar o código desses módulos.

Você vai criar dois módulos em um mesmo workspace, fazer mudanças que envolvem os dois e observar os efeitos dessas mudanças em um build.

**Nota** — Para ver outros tutoriais, consulte [Tutoriais](https://go.dev/doc/tutorial/).

## Pré-requisitos

- **Go.** Recomendamos usar a versão mais recente do Go para acompanhar este tutorial. Consulte as instruções em [Instalação do Go](https://go.dev/doc/install).
- **Uma ferramenta para editar o código.** Qualquer editor de texto que você já tenha serve.
- **Um terminal de comandos.** O Go funciona bem em qualquer terminal no Linux e no Mac. No Windows, você pode usar o PowerShell ou o cmd.

<a name="create_folder"></a>
## Crie um módulo para o seu código

Para começar, crie um módulo para o código que você vai escrever.

1. Abra um terminal e vá para sua pasta pessoal.

   No Linux ou no Mac, faça assim.

   ```shell
   $ cd
   ```

   <!-- fala: Digite cê dê, sem argumentos. -->

   No Windows, faça assim.

   ```shell
   C:\> cd %HOMEPATH%
   ```

   <!-- fala: No prompt do Windows, digite cê dê, um espaço e a variável Home Path entre sinais de porcentagem. -->

   No restante do tutorial, o símbolo `$` representa o prompt do terminal. Os comandos também funcionam no Windows.

2. No terminal, crie uma pasta chamada `workspace` para o seu código.

   ```shell
   $ mkdir workspace
   $ cd workspace
   ```

   <!-- fala: Use mkdir workspace para criar a pasta e cê dê workspace para entrar nela. -->

3. Inicialize o módulo.

   Neste exemplo, vamos criar um módulo chamado `hello` que depende do módulo `golang.org/x/example`.

   Crie o módulo `hello`.

   ```shell
   $ mkdir hello
   $ cd hello
   $ go mod init example.com/hello
   go: creating new go.mod: module example.com/hello
   ```

   <!-- fala: Execute mkdir hello, entre na pasta com cê dê hello e digite go mod init example ponto com barra hello. O Go confirma que criou o arquivo go ponto mod para o módulo. -->

   Use `go get` para incluir uma dependência do pacote `golang.org/x/example/hello/reverse`.

   ```shell
   $ go get golang.org/x/example/hello/reverse
   ```

   <!-- fala: Digite go get, seguido do caminho golang ponto org, barra xis, barra example, barra hello, barra reverse. -->

   Na pasta `hello`, crie o arquivo `hello.go` com o conteúdo abaixo.

   ```go
   package main

   import (
       "fmt"

       "golang.org/x/example/hello/reverse"
   )

   func main() {
       fmt.Println(reverse.String("Hello"))
   }
   ```

   <!-- fala: No pacote main, importe éfe eme tê e o pacote reverse que acabou de baixar. Dentro da função main, chame reverse ponto String com a palavra Hello e passe o resultado para Print line. -->

   Agora execute o programa `hello`.

   ```shell
   $ go run .
   olleH
   ```

   <!-- fala: Execute go run, espaço, ponto. A palavra Hello aparece de trás para a frente. O, ele, ele, e, agá maiúsculo. -->

## Crie o workspace

Nesta etapa, vamos criar um arquivo `go.work` para definir um workspace que contenha o módulo.

#### Inicialize o workspace

Na pasta `workspace`, execute o comando abaixo.

```shell
$ go work init ./hello
```

<!-- fala: Digite go work init, espaço, ponto, barra hello. -->

O comando `go work init` pede ao `go` que crie um arquivo `go.work` para um workspace que inclua os módulos da pasta `./hello`.

O arquivo `go.work` que o comando `go` produz se parece com este.

```text
go 1.18

use ./hello
```

<!-- fala: Na primeira linha do exemplo, go e a versão um ponto dezoito. Mais abaixo, a diretiva use, seguida de ponto, barra hello. -->

A sintaxe de `go.work` é parecida com a de `go.mod`.

A diretiva `go` indica qual versão do Go usar para interpretar o arquivo. Ela é semelhante à diretiva `go` do `go.mod`.

A diretiva `use` informa ao Go que o módulo da pasta `hello` deve ser tratado como um dos módulos principais durante o build.

Assim, o módulo fica ativo em qualquer subpasta de `workspace`.

#### Execute o programa a partir da pasta do workspace

Na pasta `workspace`, execute o comando abaixo.

```shell
$ go run ./hello
olleH
```

<!-- fala: Digite go run, espaço, ponto, barra hello. A saída é novamente a palavra Hello ao contrário. -->

O comando `go` considera principais todos os módulos do workspace. Isso permite fazer referência a um pacote do módulo mesmo estando fora dele. Se você executasse `go run` fora tanto do módulo quanto do workspace, ocorreria um erro, pois o comando `go` não saberia que módulos usar.

Agora vamos adicionar ao workspace uma cópia local do módulo `golang.org/x/example/hello`. Esse módulo fica em uma subpasta do repositório Git `go.googlesource.com/example`. Depois, vamos acrescentar ao pacote `reverse` uma nova função que poderemos usar no lugar de `String`.

## Baixe e modifique o módulo `golang.org/x/example/hello`

Nesta etapa, vamos baixar uma cópia do repositório Git que contém o módulo `golang.org/x/example/hello`, adicioná-lo ao workspace e escrever nele uma função nova para usar no programa `hello`.

1. Clone o repositório.

   Na pasta do workspace, use o comando `git` para clonar o repositório.

   ```shell
   $ git clone https://go.googlesource.com/example
   Cloning into 'example'...
   remote: Total 165 (delta 27), reused 165 (delta 27)
   Receiving objects: 100% (165/165), 434.18 KiB | 1022.00 KiB/s, done.
   Resolving deltas: 100% (27/27), done.
   ```

   <!-- fala: Execute git clone com o endereço HTTPS go ponto Google Source ponto com barra example. O Git cria a cópia na pasta example. No exemplo, ele recebe cento e sessenta e cinco objetos e resolve vinte e sete diferenças. As duas etapas chegam a cem por cento. -->

2. Acrescente o módulo ao workspace.

   O Git acabou de colocar a cópia do repositório em `./example`. O código-fonte do módulo `golang.org/x/example/hello` fica em `./example/hello`. Adicione esse módulo ao workspace.

   ```shell
   $ go work use ./example/hello
   ```

   <!-- fala: Execute go work use, espaço, ponto, barra example, barra hello. -->

   O comando `go work use` acrescenta um novo módulo ao arquivo `go.work`. Agora o arquivo fica assim.

   ```text
   go 1.18

   use (
       ./hello
       ./example/hello
   )
   ```

   <!-- fala: A diretiva go continua indicando a versão um ponto dezoito. A diretiva use agora tem uma lista entre parênteses com dois caminhos relativos, hello e example barra hello. -->

   O workspace agora inclui tanto o módulo `example.com/hello` quanto `golang.org/x/example/hello`. Este último fornece o pacote `golang.org/x/example/hello/reverse`.

   Com isso, podemos usar o código novo que vamos escrever na nossa cópia do pacote `reverse` em vez da versão que o comando `go get` baixou para o cache de módulos.

3. Adicione a nova função.

   Vamos acrescentar ao pacote `golang.org/x/example/hello/reverse` uma função para inverter a ordem dos algarismos de um número.

   Na pasta `workspace/example/hello/reverse`, crie um arquivo chamado `int.go` com o código a seguir.

   ```go
   package reverse

   import "strconv"

   // Int returns the decimal reversal of the integer i.
   func Int(i int) int {
       i, _ = strconv.Atoi(String(strconv.Itoa(i)))
       return i
   }
   ```

   <!-- fala: No pacote reverse, importe ésse tê érre conv. Crie uma função chamada Int, que recebe e devolve um inteiro. De dentro para fora, a função Itoa transforma o número em texto, String inverte o texto e Atoi converte o texto de volta para inteiro. A atribuição guarda o inteiro na variável i e descarta o erro com o sublinhado. No fim, a função retorna i. -->

4. Altere o programa `hello` para usar a função.

   Substitua o conteúdo de `workspace/hello/hello.go` pelo seguinte.

   ```go
   package main

   import (
       "fmt"

       "golang.org/x/example/hello/reverse"
   )

   func main() {
       fmt.Println(reverse.String("Hello"), reverse.Int(24601))
   }
   ```

   <!-- fala: Mantenha os imports de éfe eme tê e reverse. Na função main, passe dois resultados para Print line. O primeiro é reverse ponto String de Hello. O segundo é reverse ponto Int de vinte e quatro mil seiscentos e um. -->

#### Execute o código no workspace

Na pasta do workspace, execute o comando abaixo.

```shell
$ go run ./hello
olleH 10642
```

<!-- fala: Use go run, espaço, ponto, barra hello. Você verá a palavra Hello invertida e o número dez mil seiscentos e quarenta e dois, com os algarismos do número original em ordem inversa. -->

O comando `go` encontra o módulo `example.com/hello` solicitado na linha de comando na pasta `hello` indicada pelo arquivo `go.work`. Da mesma forma, usa `go.work` para resolver o import de `golang.org/x/example/hello/reverse`.

Para trabalhar em vários módulos, você pode usar `go.work` no lugar de adicionar diretivas [`replace`](https://go.dev/ref/mod#go-mod-file-replace).

Como os dois módulos estão no mesmo workspace, é fácil alterar um deles e usar a mudança no outro.

#### Uma etapa para o futuro

Para publicar esses módulos corretamente, precisaríamos agora lançar uma versão de `golang.org/x/example/hello`, por exemplo `v0.1.0`. Normalmente fazemos isso marcando um commit com uma tag no repositório de controle de versão do módulo. Saiba mais na [documentação do fluxo de publicação de módulos](https://go.dev/doc/modules/release-workflow). Assim que a versão estiver publicada, poderemos aumentar a versão exigida de `golang.org/x/example/hello` em `hello/go.mod`.

```shell
cd hello
go get golang.org/x/example/hello@v0.1.0
```

<!-- fala: Entre na pasta com cê dê hello. Em seguida, use go get com o caminho golang ponto org, barra xis, barra example, barra hello, arroba vê zero ponto um ponto zero. -->

Assim, o comando `go` consegue resolver os módulos corretamente fora do workspace.

## Saiba mais sobre workspaces

Além de `go work init`, que já vimos neste tutorial, o comando `go` oferece outros subcomandos para trabalhar com workspaces.

- `go work use [-r] [dir]` acrescenta ao arquivo `go.work` uma diretiva `use` para a pasta `dir`, se ela existir. Se a pasta informada não existir, o comando remove a entrada correspondente de `use`. A flag `-r` examina recursivamente as subpastas de `dir`.
- `go work edit` edita `go.work` de forma parecida com o funcionamento de `go mod edit`.
- `go work sync` sincroniza as dependências da lista de build do workspace com cada um dos módulos que o compõem.

Para mais detalhes sobre workspaces e arquivos `go.work`, consulte [Workspaces](https://go.dev/ref/mod#workspaces) na referência de módulos do Go.
