Na [seção anterior](https://go.dev/doc/tutorial/create-module), você criou o módulo `greetings`. Agora vai escrever código para chamar a função `Hello` do módulo que acabou de criar. Esse novo código vai rodar como uma aplicação e chamar o código do módulo `greetings`.

> **Nota** — Este tópico faz parte de um tutorial em várias etapas que começa com [Crie um módulo em Go](https://go.dev/doc/tutorial/create-module).

1. Crie uma pasta `hello` para o código-fonte do módulo Go. É nela que você vai escrever a aplicação que faz a chamada.

   Ao terminar, as pastas `hello` e `greetings` devem estar no mesmo nível da hierarquia, como no esquema abaixo.

   ```text
   <home>/
    |-- greetings/
    |-- hello/
   ```

   <!-- fala: A pasta pessoal tem duas subpastas lado a lado. Uma se chama greetings e a outra, hello. -->

   Por exemplo, se o terminal estiver aberto em `greetings`, você pode usar os comandos a seguir.

   ```shell
   cd ..
   mkdir hello
   cd hello
   ```

   <!-- fala: Use cê dê, espaço, dois pontos seguidos, para subir uma pasta. Em seguida, mkdir hello cria a nova pasta e cê dê hello entra nela. -->

2. Ative o controle das dependências do código que você vai escrever.

   Para isso, execute o [comando `go mod init`](https://go.dev/ref/mod#go-mod-init) e informe o nome do módulo que vai conter o código.

   Neste tutorial, use `example.com/hello` como caminho do módulo.

   ```shell
   $ go mod init example.com/hello
   go: creating new go.mod: module example.com/hello
   ```

   <!-- fala: Digite go mod init example ponto com barra hello. O Go informa que criou um novo arquivo go ponto mod para esse módulo. -->

3. No editor de texto, crie um arquivo chamado `hello.go` dentro da pasta `hello` para escrever o código.

4. Escreva o código que chama a função `Hello` e imprime o valor que ela retorna. Para isso, cole o trecho abaixo em `hello.go`.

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

   <!-- fala: Declare o pacote main. Importe éfe eme tê e example ponto com barra greetings. Na função main, chame greetings ponto Hello com o nome Gladys. Guarde a resposta na variável message e imprima essa variável com Print line. -->

   Veja o que você fez nesse código.

   - Declarou um pacote `main`. Em Go, o código executado como uma aplicação precisa estar em um pacote `main`.
   - Importou dois pacotes, `example.com/greetings` e [`fmt`](https://pkg.go.dev/fmt/). Isso dá ao seu código acesso às funções dos dois pacotes. A importação de `example.com/greetings`, o pacote do módulo criado na etapa anterior, dá acesso à função `Hello`. Já `fmt` oferece funções para lidar com entrada e saída de texto, como imprimir texto no console.
   - Obteve uma saudação ao chamar a função `Hello` do pacote `greetings`.

5. Edite o módulo `example.com/hello` para que ele use a cópia local de `example.com/greetings`.

   Para usar o módulo `example.com/greetings` em produção, você o publicaria a partir do repositório, com um caminho de módulo que correspondesse ao endereço de publicação. Assim, as ferramentas do Go conseguiriam encontrá-lo e baixá-lo. Por enquanto, como você ainda não publicou o módulo, precisa adaptar `example.com/hello` para localizar o código de `example.com/greetings` no sistema de arquivos local.

   Use o [comando `go mod edit`](https://go.dev/ref/mod#go-mod-edit) para editar `example.com/hello`. Assim, em vez de procurarem o módulo no endereço indicado pelo caminho, onde ele ainda não está, as ferramentas do Go vão procurá-lo na pasta local, onde ele já existe.

   1. No terminal, dentro da pasta `hello`, execute o comando abaixo.

      ```shell
      $ go mod edit -replace example.com/greetings=../greetings
      ```

      <!-- fala: Use go mod edit com a opção hífen replace. Em seguida, informe example ponto com barra greetings, sinal de igual, dois pontos seguidos, barra greetings. Essa é a pasta vizinha. -->

      O comando diz ao Go para substituir `example.com/greetings` por `../greetings` ao procurar a dependência. Depois da execução, o `go.mod` da pasta `hello` deve conter uma [diretiva `replace`](https://go.dev/doc/modules/gomod-ref#replace).

      ```text
      module example.com/hello

      go 1.16

      replace example.com/greetings => ../greetings
      ```

      <!-- fala: O exemplo declara o módulo example ponto com barra hello e a versão um ponto dezesseis do Go. A diretiva replace associa o endereço do módulo greetings à pasta greetings que fica um nível acima e ao lado de hello. -->

   2. Ainda na pasta `hello`, execute o [comando `go mod tidy`](https://go.dev/ref/mod#go-mod-tidy) para sincronizar as dependências de `example.com/hello`. Ele acrescenta as dependências exigidas pelo código que o módulo ainda não registra.

      ```shell
      $ go mod tidy
      go: found example.com/greetings in example.com/greetings v0.0.0-00010101000000-000000000000
      ```

      <!-- fala: Depois de go mod tidy, o Go informa que encontrou o pacote greetings no módulo de mesmo nome. Ele mostra uma versão provisória que começa com vê zero ponto zero ponto zero, seguida de uma data e de um identificador preenchido com zeros. -->

      Quando o comando terminar, o `go.mod` de `example.com/hello` deve ficar assim.

      ```text
      module example.com/hello

      go 1.16

      replace example.com/greetings => ../greetings

      require example.com/greetings v0.0.0-00010101000000-000000000000
      ```

      <!-- fala: Continuam no arquivo o nome do módulo hello, a versão do Go e o redirecionamento local. Aparece também a linha require, com o caminho example ponto com barra greetings e a mesma versão provisória que vimos no terminal. -->

      O comando encontrou o código local na pasta `greetings` e incluiu uma [diretiva `require`](https://go.dev/doc/modules/gomod-ref#require) para indicar que `example.com/hello` depende de `example.com/greetings`. Você criou essa dependência quando importou o pacote `greetings` em `hello.go`.

      O número depois do caminho do módulo é uma *pseudo-version*. É um número gerado para ocupar o lugar de uma versão semântica, que o módulo ainda não tem.

      Para fazer referência a um módulo publicado, normalmente o `go.mod` omite a diretiva `replace` e inclui uma diretiva `require` com o número de uma versão marcada com uma tag no final.

      ```text
      require example.com/greetings v1.1.0
      ```

      <!-- fala: Nesse exemplo, a diretiva require pede a versão um ponto um ponto zero de example ponto com barra greetings. -->

      Para saber mais sobre números de versão, consulte [Numeração de versões dos módulos](https://go.dev/doc/modules/version-numbers).

6. No terminal, dentro da pasta `hello`, execute o código para confirmar que funciona.

   ```shell
   $ go run .
   Hi, Gladys. Welcome!
   ```

   <!-- fala: Digite go run, espaço, ponto. Você vai ver a saudação em inglês para Gladys, que quer dizer “Oi, Gladys. Boas-vindas!” -->

Parabéns! Você escreveu dois módulos que já funcionam. No próximo tópico, vai acrescentar o tratamento de erros.

[← Crie um módulo em Go](https://go.dev/doc/tutorial/create-module) · [Retorne e trate um erro →](https://go.dev/doc/tutorial/handle-errors)
