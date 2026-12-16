Neste último tópico, você vai aprender dois novos comandos `go`. O comando `go run` é um atalho útil para compilar e executar um programa enquanto você faz alterações frequentes, mas não deixa um binário executável para você usar depois.

Aqui você vai conhecer mais dois comandos para compilar código.

- O [comando `go build`](https://go.dev/cmd/go/#hdr-Compile_packages_and_dependencies) compila os pacotes e suas dependências, sem instalar o resultado.
- O [comando `go install`](https://go.dev/ref/mod#go-install) compila e instala os pacotes.

> **Nota** — Este tópico faz parte de um tutorial em várias etapas que começa com [Crie um módulo em Go](https://go.dev/doc/tutorial/create-module).

1. No terminal, dentro da pasta `hello`, execute o comando `go build` para compilar o código e gerar um executável.

   ```shell
   $ go build
   ```

   <!-- fala: Digite go build na pasta hello. Se tudo correr bem, o executável fica nessa pasta. -->

2. Ainda na pasta `hello`, rode o novo executável `hello` para confirmar que o código funciona.

   O resultado pode variar dependendo de você ter alterado ou não o código em `greetings.go` depois do teste.

   - No Linux ou no Mac, use o comando a seguir.

     ```shell
     $ ./hello
     map[Darrin:Great to see you, Darrin! Gladys:Hail, Gladys! Well met! Samantha:Hail, Samantha! Well met!]
     ```

     <!-- fala: Digite ponto, barra, hello. O map do exemplo associa a Darrin uma mensagem dizendo que é bom vê-lo. Gladys e Samantha recebem saudações que começam com Hail e terminam com Well met, cada uma com o próprio nome. -->

   - No Windows, use este comando.

     ```shell
     $ hello.exe
     map[Darrin:Great to see you, Darrin! Gladys:Hail, Gladys! Well met! Samantha:Hail, Samantha! Well met!]
     ```

     <!-- fala: Digite hello ponto é xis e. No exemplo do Windows, aparece a mesma associação. Darrin recebe a frase Great to see you, e Gladys e Samantha recebem Hail e Well met com seus nomes. -->

   Você compilou a aplicação e gerou um arquivo executável que já pode usar. Por enquanto, para executar o programa, você precisa estar na pasta do executável ou informar o caminho até ele.

   A seguir, você vai instalar o executável para poder rodá-lo sem informar o caminho.

3. Descubra o caminho de instalação do Go, ou seja, o local onde o comando `go` vai instalar o pacote atual.

   Para descobrir o caminho, execute o [comando `go list`](https://go.dev/cmd/go/#hdr-List_packages_or_modules) como no exemplo.

   ```shell
   $ go list -f '{{.Target}}'
   ```

   <!-- fala: Digite go list com a opção hífen éfe. Entre aspas simples, escreva duas chaves de abertura, ponto, Target com tê maiúsculo e duas chaves de fechamento. O resultado indica o destino do executável. -->

   Por exemplo, o comando pode mostrar `/home/gopher/bin/hello`. Isso significa que os binários são instalados em `/home/gopher/bin`. Você vai precisar dessa pasta na próxima etapa.

4. Acrescente a pasta de instalação do Go ao `PATH` do shell do sistema.

   Assim, você poderá rodar o executável do programa sem informar onde ele está.

   - No Linux ou no Mac, execute o comando a seguir.

     ```shell
     $ export PATH=$PATH:/path/to/your/install/directory
     ```

     <!-- fala: Use export para definir PATH. Preserve o valor atual com cifrão PATH, acrescente dois pontos e o caminho da pasta de instalação que você acabou de identificar. -->

   - No Windows, execute este comando.

     ```shell
     $ set PATH=%PATH%;C:\path\to\your\install\directory
     ```

     <!-- fala: No prompt do Windows, use set PATH igual a PATH entre sinais de porcentagem, seguido de ponto e vírgula e do caminho da pasta de instalação. No exemplo, o caminho começa na unidade C. -->

   Como alternativa, se você já tem uma pasta como `$HOME/bin` no `PATH` do shell e quer instalar os programas em Go ali, pode mudar o destino da instalação. Defina a variável `GOBIN` com o [comando `go env`](https://go.dev/cmd/go/#hdr-Print_Go_environment_information).

   ```shell
   $ go env -w GOBIN=/path/to/your/bin
   ```

   <!-- fala: No Linux ou no Mac, execute go env com a opção hífen dáblio e informe GOBIN, sinal de igual e o caminho da sua pasta de binários. -->

   Ou use a forma abaixo.

   ```shell
   $ go env -w GOBIN=C:\path\to\your\bin
   ```

   <!-- fala: No Windows, também use go env com hífen dáblio. Atribua a GOBIN um caminho no formato do Windows, como o da unidade C mostrado no exemplo. -->

5. Depois de atualizar o `PATH` do shell, execute `go install` para compilar e instalar o pacote.

   ```shell
   $ go install
   ```

   <!-- fala: Digite go install. O comando compila o pacote e coloca o executável no destino de instalação. -->

6. Agora basta digitar o nome da aplicação para executá-la. Para experimentar, abra um novo terminal, entre em outra pasta e digite o nome do executável `hello`.

   ```shell
   $ hello
   map[Darrin:Hail, Darrin! Well met! Gladys:Great to see you, Gladys! Samantha:Hail, Samantha! Well met!]
   ```

   <!-- fala: Digite apenas hello. No exemplo, o map agora traz Hail e Well met para Darrin e Samantha, enquanto Gladys recebe Great to see you. Os três nomes aparecem nas respectivas mensagens. -->

E assim termina este tutorial de Go!

[← Adicione um teste](https://go.dev/doc/tutorial/add-a-test) · [Conclusão e links para saber mais →](https://go.dev/doc/tutorial/module-conclusion)
