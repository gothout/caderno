Quando seu código usa pacotes externos, esses pacotes, distribuídos em módulos, passam a ser dependências do projeto. Com o tempo, talvez seja preciso atualizá-los ou substituí-los. Go oferece ferramentas para gerenciar dependências que ajudam a manter a segurança das aplicações à medida que você incorpora pacotes externos.

Aqui, vamos ver como gerenciar as dependências que você acrescenta ao código. Você pode fazer a maioria dessas tarefas com as próprias ferramentas do Go. Vamos conhecer também outras operações relacionadas a dependências que podem ser úteis no dia a dia.

**Veja também**

* Se você está começando a trabalhar com dependências na forma de módulos, veja uma breve introdução no [tutorial de primeiros passos](https://go.dev/doc/tutorial/getting-started).
* Usar o comando `go` para gerenciar as dependências ajuda a manter a consistência dos requisitos e a validade do conteúdo de `go.mod`. Para consultar a referência dos comandos, veja [Comando go](https://go.dev/cmd/go/). Você também pode pedir ajuda no terminal com `go help` seguido do _nome do comando_, como em `go help mod tidy`.
* Os comandos do Go que alteram dependências editam seu arquivo `go.mod`. Saiba mais sobre o conteúdo do arquivo na [referência de go.mod](https://go.dev/doc/modules/gomod-ref).
* Configurar o editor ou a IDE para reconhecer módulos Go pode facilitar o gerenciamento deles. Para conhecer os editores com suporte a Go, consulte [Plugins de editores e IDEs](https://go.dev/doc/editors.html).
* Para aprender a desenvolver, publicar e versionar módulos que outras pessoas vão usar, assunto que fica fora do escopo desta página, consulte [Como desenvolver e publicar módulos](https://go.dev/doc/modules/developing).

<a name="workflow"></a>
## Fluxo de trabalho para usar e gerenciar dependências

As ferramentas do Go permitem obter e usar pacotes úteis para seu projeto. Você pode procurar esses pacotes em [pkg.go.dev](https://pkg.go.dev) e usar o comando `go` para incorporá-los ao seu código e chamar as funções que oferecem.

A lista a seguir traz as etapas mais comuns do gerenciamento de dependências. Você encontra mais detalhes sobre cada uma delas nas próximas seções.

1. [Encontre pacotes úteis](https://go.dev/doc/modules/managing-dependencies#locating_packages) em [pkg.go.dev](https://pkg.go.dev).
2. [Importe os pacotes](https://go.dev/doc/modules/managing-dependencies#locating_packages) que deseja usar no seu código.
3. Se seu código ainda não estiver em um módulo, coloque-o em um para acompanhar as dependências. Consulte [Como ativar o controle de dependências](https://go.dev/doc/modules/managing-dependencies#enable_tracking).
4. [Adicione os pacotes externos como dependências](https://go.dev/doc/modules/managing-dependencies#adding_dependency) para poder gerenciá-los.
5. [Atualize as dependências ou volte a versões anteriores](https://go.dev/doc/modules/managing-dependencies#upgrading) conforme precisar ao longo do tempo.

<a name="modules"></a>
## Como gerenciar dependências na forma de módulos

Em Go, você gerencia dependências na forma de módulos que contêm os pacotes importados pelo código. Os seguintes recursos dão suporte a esse processo.

* Um **sistema descentralizado para publicar** módulos e obter o código deles. Os desenvolvedores disponibilizam módulos a partir dos próprios repositórios e os publicam com um número de versão.
* Um **buscador de pacotes** e um site para navegar pela documentação, o pkg.go.dev, onde você encontra módulos. Consulte [Como localizar e importar pacotes úteis](https://go.dev/doc/modules/managing-dependencies#locating_packages).
* Uma **convenção para numerar versões** de módulos que ajuda a entender as garantias de estabilidade e compatibilidade com versões anteriores. Consulte [Como numerar as versões de um módulo](https://go.dev/doc/modules/version-numbers).
* **Ferramentas do Go** que facilitam o gerenciamento das dependências, desde baixar o código-fonte de um módulo até atualizá-lo, entre outras tarefas. Veja as seções a seguir para saber mais.

<a name="locating_packages"></a>
## Como localizar e importar pacotes úteis

Pesquise em [pkg.go.dev](https://pkg.go.dev) para encontrar pacotes com funções que possam ser úteis no seu projeto.

Quando encontrar um pacote que queira usar, localize o caminho dele no alto da página e clique no botão **Copy path** para copiá-lo para a área de transferência. No seu código, cole o caminho em uma declaração de importação, como no exemplo a seguir.

```go
import "rsc.io/quote"
```

<!-- fala: A declaração import recebe o caminho rsc ponto io, barra, quote, entre aspas. Esse é o pacote que o código vai usar. -->

Depois de importar o pacote no código, ative o controle de dependências e obtenha o código do pacote para a compilação. Saiba mais em [Como ativar o controle de dependências no código](https://go.dev/doc/modules/managing-dependencies#enable_tracking) e [Como adicionar uma dependência](https://go.dev/doc/modules/managing-dependencies#adding_dependency).

<a name="enable_tracking"></a>
## Como ativar o controle de dependências no código

Para acompanhar e gerenciar as dependências que você adicionar, comece colocando o código em um módulo próprio. Isso cria um arquivo `go.mod` na raiz da árvore de código-fonte. O arquivo vai listar as dependências que você incluir.

Para colocar seu código em um módulo próprio, use o [comando `go mod init`](https://go.dev/ref/mod#go-mod-init). No terminal, por exemplo, entre no diretório raiz do código e execute o comando como no exemplo a seguir.

```shell
$ go mod init example/mymodule
```

<!-- fala: Execute go mod init com o caminho example, barra, mymodule. O comando cria o arquivo go.mod na raiz e registra esse caminho como nome do módulo. -->

O argumento de `go mod init` é o caminho do módulo. Se possível, esse caminho deve corresponder à localização do repositório do código-fonte.

Se ainda não souber onde o repositório vai ficar, escolha um substituto seguro. Pode ser um domínio que pertence a você ou outro nome sob seu controle, como o nome da empresa, seguido de um caminho derivado do nome do módulo ou do diretório de código-fonte. Saiba mais em [Como dar nome a um módulo](https://go.dev/doc/modules/managing-dependencies#naming_module).

À medida que você usa as ferramentas do Go para gerenciar as dependências, elas atualizam o arquivo `go.mod` para manter a lista de dependências em dia.

Quando você adiciona dependências, as ferramentas também criam um arquivo `go.sum` com os *checksums* dos módulos dos quais o código depende. O Go usa esses valores para verificar a integridade dos arquivos de módulo baixados. Isso é especialmente importante para outras pessoas que trabalham no projeto.

Inclua os arquivos `go.mod` e `go.sum` no repositório junto com o código.

Para saber mais, consulte a [referência de go.mod](https://go.dev/doc/modules/gomod-ref).

<a name="naming_module"></a>
## Como dar nome a um módulo

Ao executar `go mod init` para criar um módulo e controlar as dependências, você informa um caminho que serve como nome do módulo. Esse caminho vira o prefixo dos caminhos de importação dos pacotes contidos nele. Escolha um caminho que não entre em conflito com o de outros módulos.

No mínimo, o caminho precisa indicar algo sobre a origem do módulo, por exemplo, o nome da empresa, de quem o criou ou de quem é responsável por ele. O caminho também pode dar mais detalhes sobre o que o módulo é ou faz.

O caminho costuma seguir este formato.

```text
<prefix>/<descriptive-text>
```

<!-- fala: O caminho tem duas partes separadas por uma barra. Primeiro vem um prefixo. Depois da barra vem um texto descritivo. -->

* O _prefixo_ costuma ser uma string que descreve parte do módulo, por exemplo, sua origem. Há duas opções comuns.
  * A localização do repositório em que as ferramentas do Go encontram o código-fonte do módulo. Essa opção é obrigatória se você for publicá-lo. Um exemplo seria `github.com/<project-name>/`. Adote essa boa prática se houver a possibilidade de publicar o módulo para outras pessoas. Para saber mais, consulte [Como desenvolver e publicar módulos](https://go.dev/doc/modules/developing).
  * Um nome sob seu controle. Se não usar o nome de um repositório, escolha um prefixo que você tenha confiança de que outras pessoas não vão usar. Uma boa opção é o nome da sua empresa. Evite termos comuns como `widgets`, `utilities` e `app`.
* Para o _texto descritivo_, uma boa escolha é o nome do projeto. Lembre-se de que cabe principalmente aos nomes dos pacotes descrever a funcionalidade. O caminho do módulo cria um espaço de nomes, ou *namespace*, para os nomes desses pacotes.

**Prefixos reservados para caminhos de módulos**

O Go garante que as strings a seguir não serão usadas em nomes de pacotes.

- `test` pode servir como prefixo do caminho de um módulo criado para testar localmente funções de outro módulo. Use o prefixo `test` nos módulos criados como parte de um teste. Por exemplo, o próprio teste pode executar `go mod init test` e depois configurar o módulo de determinada maneira para realizar um teste com uma ferramenta de análise de código-fonte Go.
- `example` aparece como prefixo de caminho em algumas partes da documentação do Go, como nos tutoriais em que você cria um módulo só para acompanhar as dependências. A documentação também usa `example.com` para ilustrar situações em que o módulo de exemplo poderia ser publicado.

<a name="adding_dependency"></a>
## Como adicionar uma dependência

Depois de importar pacotes de um módulo publicado, você pode adicionar o módulo como uma dependência gerenciada com o [comando `go get`](https://go.dev/cmd/go/#hdr-Add_dependencies_to_current_module_and_install_them).

O comando realiza as operações a seguir.

* Se necessário, adiciona diretivas `require` ao `go.mod` para os módulos necessários à compilação dos pacotes indicados na linha de comando. Uma diretiva `require` registra a versão mínima de um módulo do qual o seu depende. Saiba mais na [referência de go.mod](https://go.dev/doc/modules/gomod-ref).
* Se necessário, baixa o código-fonte dos módulos para que você possa compilar os pacotes que dependem deles. O download pode vir de um proxy de módulos como proxy.golang.org ou diretamente de repositórios de controle de versão. O código-fonte fica armazenado em um cache local.

  Você pode configurar de onde as ferramentas do Go baixam os módulos. Saiba mais em [Como especificar um servidor proxy de módulos](https://go.dev/doc/modules/managing-dependencies#proxy_server).

Veja alguns exemplos.

* Para adicionar todas as dependências de um pacote do seu módulo, execute um comando como o que aparece abaixo. O ponto `.` se refere ao pacote do diretório atual.

  ```shell
  $ go get .
  ```

  <!-- fala: Execute go get seguido de um espaço e um ponto. O ponto indica que você quer as dependências do pacote do diretório atual. -->

* Para adicionar uma dependência específica, passe o caminho do módulo como argumento do comando.

  ```shell
  $ go get example.com/theirmodule
  ```

  <!-- fala: Execute go get com o caminho example ponto com, barra, theirmodule. O Go acrescenta o módulo indicado como dependência. -->

O comando também autentica cada módulo que baixa. Isso garante que o conteúdo permaneceu o mesmo desde a publicação. Se o módulo tiver mudado depois de publicado, por exemplo, porque alguém modificou o conteúdo do commit, as ferramentas do Go exibirão um erro de segurança. Essa verificação ajuda a proteger você contra módulos adulterados.

<a name="getting_version"></a>
## Como obter uma versão específica de uma dependência

Você pode obter uma versão específica do módulo de uma dependência indicando a versão no comando `go get`. O comando atualiza a diretiva `require` no arquivo `go.mod`. Também é possível fazer essa alteração manualmente.

Há algumas situações em que você pode querer escolher a versão.

* Você quer experimentar uma versão de pré-lançamento específica de um módulo.
* Descobriu que a versão exigida atualmente não funciona bem no seu caso e quer obter uma versão em que sabe que pode confiar.
* Quer atualizar um módulo que já usa ou voltar a uma versão anterior dele.

Veja alguns exemplos de uso do [comando `go get`](https://go.dev/ref/mod#go-get).

* Para obter uma versão numerada específica, acrescente ao caminho do módulo o sinal `@` seguido da versão desejada.

  ```shell
  $ go get example.com/theirmodule@v1.3.4
  ```

  <!-- fala: Execute go get com o caminho example ponto com, barra, theirmodule, seguido de arroba v um ponto três ponto quatro, sem espaços entre o caminho, a arroba e a versão. -->

* Para obter a versão mais recente, acrescente `@latest` ao caminho do módulo.

  ```shell
  $ go get example.com/theirmodule@latest
  ```

  <!-- fala: No mesmo comando go get, coloque arroba latest no fim do caminho de theirmodule. Assim, você pede a versão mais recente disponível. -->

O exemplo a seguir mostra como exigir uma versão específica com a diretiva `require` do arquivo `go.mod`. Saiba mais na [referência de go.mod](https://go.dev/doc/modules/gomod-ref).

```text
require example.com/theirmodule v1.3.4
```

<!-- fala: A diretiva require é seguida pelo caminho example ponto com, barra, theirmodule, um espaço e a versão v um ponto três ponto quatro. -->

<a name="discovering_updates"></a>
## Como descobrir quais atualizações estão disponíveis

Você pode verificar se há versões novas das dependências que o módulo atual já usa. Use o comando `go list` para listar as dependências do seu módulo e a versão mais recente disponível de cada uma. Depois de identificar as opções de atualização, experimente-as com seu código para decidir se vale adotar as novas versões.

Para saber mais sobre o comando `go list`, consulte [`go list -m`](https://go.dev/ref/mod#go-list-m).

Veja dois exemplos.

* Liste todos os módulos dos quais o módulo atual depende, com a versão mais recente disponível de cada um.

  ```shell
  $ go list -m -u all
  ```

  <!-- fala: Execute go list com as opções menos m e menos u, seguidas de all. A primeira opção faz a listagem por módulos, a segunda pede informações de atualização e all inclui todos os módulos. -->

* Exiba a versão mais recente disponível de um módulo específico.

  ```shell
  $ go list -m -u example.com/theirmodule
  ```

  <!-- fala: Use go list com as mesmas opções menos m e menos u. No lugar de all, passe o caminho example ponto com, barra, theirmodule, para consultar só esse módulo. -->

<a name="upgrading"></a>
## Como atualizar uma dependência ou voltar a uma versão anterior

Para avançar ou retroceder a versão de um módulo usado como dependência, use as ferramentas do Go para descobrir as versões disponíveis e depois adicione uma versão diferente como dependência.

1. Para descobrir novas versões, use o comando `go list` como descrito em [Como descobrir quais atualizações estão disponíveis](https://go.dev/doc/modules/managing-dependencies#discovering_updates).
2. Para adicionar uma versão específica como dependência, use o comando `go get` como descrito em [Como obter uma versão específica de uma dependência](https://go.dev/doc/modules/managing-dependencies#getting_version).

<a name="synchronizing"></a>
## Como sincronizar as dependências do código

Você pode garantir que todos os pacotes importados pelo seu código tenham as dependências gerenciadas e, ao mesmo tempo, remover as dependências de pacotes que você deixou de importar.

Isso é útil depois de fazer mudanças no código e nas dependências. Ao longo dessas alterações, o conjunto de dependências gerenciadas e de módulos baixados pode deixar de corresponder exatamente ao que os pacotes importados pelo código exigem.

Para manter as dependências em ordem, use o comando `go mod tidy`. Com base nos pacotes importados no código, ele edita o `go.mod` para adicionar módulos necessários que estejam faltando. Também remove os módulos sem uso que não fornecem nenhum pacote relevante.

O comando pode ser executado sem argumentos. A opção `-v` exibe informações sobre os módulos removidos.

```shell
$ go mod tidy
```

<!-- fala: Execute go mod tidy na raiz do módulo. A ferramenta compara as dependências com o que o código usa, acrescenta o que falta e remove o que deixou de ser necessário. -->

> **Nota do Caderno.** O guia original apresenta `-v` como única opção. Versões mais recentes do Go também aceitam outras opções, como `-diff` para mostrar as mudanças sem aplicá-las. Confira as disponíveis na sua instalação com `go help mod tidy`.

<a name="unpublished"></a>
## Como desenvolver e testar com o código de um módulo ainda não publicado

Você pode especificar que seu código use como dependências módulos que talvez ainda não tenham sido publicados. O código desses módulos pode estar nos respectivos repositórios, em um fork desses repositórios ou no mesmo disco do módulo atual, que os utiliza.

Isso pode ser útil em algumas situações.

* Você quer fazer alterações no código de um módulo externo, por exemplo, depois de criar um fork, clonar o repositório ou fazer as duas coisas. Talvez queira preparar uma correção e enviá-la em um pull request para quem desenvolve o módulo.
* Está criando um módulo que ainda não publicou. Por isso, ele não está disponível em um repositório acessível pelo comando `go get`.

<a name="local_directory"></a>
### Como usar o código de um módulo em um diretório local

Você pode indicar que o código de um módulo exigido como dependência está no mesmo disco local do código que depende dele. Isso é útil, por exemplo, nas situações abaixo.

* Você desenvolve um módulo próprio separado e quer testá-lo a partir do módulo atual.
* Você está corrigindo problemas ou adicionando funcionalidades a um módulo externo e quer testar as mudanças a partir do módulo atual. Também pode usar o módulo externo diretamente do seu fork do repositório. Saiba mais em [Como usar o código de um módulo externo a partir do seu fork](https://go.dev/doc/modules/managing-dependencies#external_fork).

Para instruir os comandos do Go a usar a cópia local do código do módulo, use a diretiva `replace` do arquivo `go.mod` para substituir o caminho informado em uma diretiva `require`. Saiba mais sobre as diretivas na [referência de go.mod](https://go.dev/doc/modules/gomod-ref).

No exemplo de `go.mod` a seguir, o módulo atual exige o módulo externo `example.com/theirmodule` com um número de versão inexistente, `v0.0.0-unpublished`. Isso permite verificar se a substituição funciona corretamente. A diretiva `replace` troca o caminho original por `../theirmodule`, um diretório que fica no mesmo nível do diretório do módulo atual.

```text
module example.com/mymodule

go 1.23.0

require example.com/theirmodule v0.0.0-unpublished

replace example.com/theirmodule v0.0.0-unpublished => ../theirmodule
```

<!-- fala: O arquivo declara o módulo example ponto com, barra, mymodule e a versão um ponto vinte e três ponto zero do Go. A diretiva require exige theirmodule na versão v zero ponto zero ponto zero, hífen, unpublished. A diretiva replace aponta exatamente essa versão para dois pontos, barra, theirmodule, ou seja, a pasta vizinha que contém a cópia local. -->

Ao configurar um par de diretivas `require` e `replace`, use os comandos [`go mod edit`](https://go.dev/ref/mod#go-mod-edit) e [`go get`](https://go.dev/ref/mod#go-get) para manter a consistência dos requisitos descritos no arquivo.

```shell
$ go mod edit -replace=example.com/theirmodule@v0.0.0-unpublished=../theirmodule
$ go get example.com/theirmodule@v0.0.0-unpublished
```

<!-- fala: Primeiro, execute go mod edit com a opção menos replace. Depois do sinal de igual, passe o caminho de theirmodule com arroba v zero ponto zero ponto zero, hífen, unpublished. Use outro sinal de igual e o caminho da pasta vizinha, dois pontos, barra, theirmodule. Em seguida, execute go get com o mesmo caminho de módulo e a mesma versão fictícia. O Go passa a usar a cópia local como dependência. -->

> **Observação.** Quando você usa a diretiva `replace`, as ferramentas do Go não autenticam os módulos externos da maneira descrita em [Como adicionar uma dependência](https://go.dev/doc/modules/managing-dependencies#adding_dependency).

Para saber mais sobre números de versão, consulte [Como numerar as versões de um módulo](https://go.dev/doc/modules/version-numbers).

O Go 1.18 introduziu o [modo workspace](https://go.dev/blog/get-familiar-with-workspaces), que permite trabalhar em vários módulos ao mesmo tempo. Consulte o [tutorial de primeiros passos com workspaces de vários módulos](https://go.dev/doc/tutorial/workspaces).

<a name="external_fork"></a>
### Como usar o código de um módulo externo a partir do seu fork

Se você criou um fork do repositório de um módulo externo, por exemplo, para corrigir um problema ou adicionar uma funcionalidade, pode configurar as ferramentas do Go para obter o código-fonte do módulo a partir do seu fork. Isso é útil para testar as mudanças com o seu próprio código.

Você também pode usar o código do módulo em um diretório no mesmo disco local do módulo que depende dele. Saiba mais em [Como usar o código de um módulo em um diretório local](https://go.dev/doc/modules/managing-dependencies#local_directory).

Para usar o fork, inclua uma diretiva `replace` no arquivo `go.mod` para substituir o caminho original do módulo externo pelo caminho do fork no seu repositório. Isso orienta as ferramentas do Go a usar o novo caminho, onde fica o fork, em operações como a compilação. Ao mesmo tempo, você pode manter as declarações de `import` com o caminho original do módulo.

Para saber mais sobre a diretiva `replace`, consulte a [referência do arquivo go.mod](https://go.dev/doc/modules/gomod-ref).

No exemplo de `go.mod` a seguir, o módulo atual exige o módulo externo `example.com/theirmodule`. A diretiva `replace` substitui o caminho original por `example.com/myfork/theirmodule`, um fork do repositório do próprio módulo.

```text
module example.com/mymodule

go 1.23.0

require example.com/theirmodule v1.2.3

replace example.com/theirmodule v1.2.3 => example.com/myfork/theirmodule v1.2.3-fixed
```

<!-- fala: O arquivo declara o módulo mymodule e a versão um ponto vinte e três ponto zero do Go. A diretiva require pede theirmodule na versão v um ponto dois ponto três. A diretiva replace troca exatamente essa versão por example ponto com, barra, myfork, barra, theirmodule, na versão v um ponto dois ponto três, hífen, fixed. -->

Ao configurar um par de diretivas `require` e `replace`, use os comandos das ferramentas do Go para manter a consistência dos requisitos descritos no arquivo. Use [`go list`](https://go.dev/ref/mod#go-list-m) para descobrir a versão usada pelo módulo atual. Depois use [`go mod edit`](https://go.dev/ref/mod#go-mod-edit) para substituir o módulo exigido pelo fork.

```shell
$ go list -m example.com/theirmodule
example.com/theirmodule v1.2.3
$ go mod edit -replace=example.com/theirmodule@v1.2.3=example.com/myfork/theirmodule@v1.2.3-fixed
```

<!-- fala: Execute go list com a opção menos m e o caminho de theirmodule. A saída mostra que a versão em uso é a v um ponto dois ponto três. Depois, use go mod edit com a opção menos replace. À esquerda da substituição, coloque o caminho original e essa versão, separados por arroba. À direita, depois do sinal de igual, coloque o caminho do fork e a versão com o sufixo hífen fixed. -->

> **Observação.** Quando você usa a diretiva `replace`, as ferramentas do Go não autenticam os módulos externos da maneira descrita em [Como adicionar uma dependência](https://go.dev/doc/modules/managing-dependencies#adding_dependency).

Para saber mais sobre números de versão, consulte [Como numerar as versões de um módulo](https://go.dev/doc/modules/version-numbers).

<a name="repo_identifier"></a>
## Como obter um commit específico por meio de um identificador do repositório

Com o comando `go get`, você pode adicionar o código ainda não publicado de um módulo a partir de um commit específico do repositório.

Para isso, execute `go get` e indique o código desejado depois de um sinal `@`. O comando acrescentará ao seu `go.mod` uma diretiva `require` que exige o módulo externo com uma pseudo-versão baseada nos dados do commit.

Os exemplos a seguir usam um módulo cujo código-fonte fica em um repositório Git.

* Para obter o módulo em um commit específico, acrescente `@` seguido do _hash do commit_.

  ```shell
  $ go get example.com/theirmodule@4cf76c2
  ```

  <!-- fala: Execute go get com o caminho de theirmodule e acrescente arroba quatro, c, f, sete, seis, c, dois. Esse trecho do hash identifica o commit desejado. -->

* Para obter o módulo de uma branch específica, acrescente `@` seguido do _nome da branch_.

  ```shell
  $ go get example.com/theirmodule@bugfixes
  ```

  <!-- fala: Depois do caminho de theirmodule no comando go get, acrescente arroba bugfixes. Esse é o nome da branch de onde o código vai ser obtido. -->

<a name="removing_dependency"></a>
## Como remover uma dependência

Quando seu código deixa de usar todos os pacotes de um módulo, você pode parar de acompanhar esse módulo como dependência.

Para deixar de acompanhar todos os módulos sem uso, execute o [comando `go mod tidy`](https://go.dev/ref/mod#go-mod-tidy). Ele também pode adicionar dependências que estejam faltando para compilar os pacotes do seu módulo.

```shell
$ go mod tidy
```

<!-- fala: Execute go mod tidy. O comando remove dependências sem uso e inclui as necessárias que ainda não estejam registradas. -->

Para remover uma dependência específica, use o [comando `go get`](https://go.dev/ref/mod#go-get) com o caminho do módulo seguido de `@none`, como no exemplo.

```shell
$ go get example.com/theirmodule@none
```

<!-- fala: Execute go get com o caminho example ponto com, barra, theirmodule e o sufixo arroba none. Esse sufixo indica que nenhuma versão desse módulo deve permanecer como dependência. -->

O comando `go get` também removerá ou fará voltar a versões anteriores outras dependências que dependam do módulo removido.

<a name="tools"></a>
## Ferramentas como dependências

As dependências de ferramentas permitem gerenciar ferramentas de desenvolvimento escritas em Go que você usa ao trabalhar no módulo. Por exemplo, você pode usar [`stringer`](https://pkg.go.dev/golang.org/x/tools/cmd/stringer) com [`go generate`](https://go.dev/blog/generate), ou um linter ou formatador específico na preparação de uma alteração para envio.

A partir do Go 1.24, você pode adicionar uma ferramenta como dependência com este comando.

```shell
$ go get -tool golang.org/x/tools/cmd/stringer
```

<!-- fala: Execute go get com a opção menos tool e o caminho golang ponto org, barra x, barra tools, barra cmd, barra stringer. Assim, stringer entra no módulo como ferramenta. -->

Isso adiciona uma [diretiva `tool`](https://go.dev/ref/mod/#go-mod-file-tool) ao `go.mod` e garante a presença das diretivas `require` necessárias. A partir daí, para executar a ferramenta, passe a `go tool` o último componente do caminho de importação que [não seja um sufixo de versão major](https://go.dev/ref/mod#major-version-suffixes).

```shell
$ go tool stringer
```

<!-- fala: Execute go tool stringer. Como a ferramenta já foi registrada no módulo, basta usar esse nome. -->

Se várias ferramentas tiverem o mesmo componente final no caminho ou se esse componente coincidir com o nome de uma ferramenta incluída na distribuição do Go, você deverá passar o caminho completo do pacote.

```shell
$ go tool golang.org/x/tools/cmd/stringer
```

<!-- fala: Execute go tool com o caminho completo, golang ponto org, barra x, barra tools, barra cmd, barra stringer. Assim, fica claro qual ferramenta executar. -->

Para ver a lista de todas as ferramentas disponíveis no momento, execute `go tool` sem argumentos.

```shell
$ go tool
```

<!-- fala: Digite apenas go tool, sem acrescentar o nome de uma ferramenta. O comando lista as ferramentas disponíveis. -->

Você pode adicionar uma diretiva `tool` ao `go.mod` manualmente, mas precisa garantir que exista uma diretiva `require` para o módulo que define a ferramenta. A maneira mais fácil de adicionar as diretivas `require` que faltam é executar o comando a seguir.

```shell
$ go mod tidy
```

<!-- fala: Execute go mod tidy para incluir os requisitos que faltam às ferramentas declaradas no módulo. -->

Os requisitos necessários para atender às dependências de ferramentas se comportam como quaisquer outros requisitos do seu [grafo de módulos](https://go.dev/ref/mod#glos-module-graph). Eles participam da [seleção de versão mínima](https://go.dev/ref/mod#minimal-version-selection) e respeitam as diretivas `require`, `replace` e `exclude`. Graças à poda do grafo de módulos, quando você depende de um módulo que tem uma ferramenta como dependência, os requisitos que existem só para atender àquela ferramenta geralmente não passam a ser requisitos do seu módulo.

O [metapadrão](https://go.dev/cmd/go#hdr-Package_lists_and_patterns) `tool` permite executar operações em todas as ferramentas de uma só vez. Por exemplo, atualize todas com `go get tool`, que equivale a `go get tool@upgrade`, ou instale todas em `$GOBIN` com `go install tool`.

Nas versões anteriores ao Go 1.24, é possível obter um efeito parecido com o da diretiva `tool` adicionando um *blank import*, uma importação com `_`, a um arquivo Go do módulo que fique de fora da compilação por meio de [restrições de build](https://pkg.go.dev/go/build/#hdr-Build_Constraints). Feito isso, use `go run` com o caminho completo do pacote para executar a ferramenta.

<a name="proxy_server"></a>
## Como especificar um servidor proxy de módulos

Ao trabalhar com módulos, as ferramentas do Go, por padrão, baixam o código de proxy.golang.org, um espelho público de módulos mantido pelo Google, ou diretamente do repositório do módulo. Você pode configurá-las para usar outro servidor proxy para baixar e autenticar módulos.

Isso pode ser útil se você ou sua equipe configurou ou escolheu outro servidor proxy de módulos. Algumas equipes, por exemplo, montam um proxy para ter mais controle sobre o uso de dependências.

Para indicar outro servidor proxy às ferramentas do Go, defina a variável de ambiente `GOPROXY` com a URL de um ou mais servidores. As ferramentas tentarão cada URL na ordem informada. Por padrão, `GOPROXY` indica primeiro um proxy público de módulos mantido pelo Google e, em seguida, o download direto do repositório indicado pelo caminho do módulo.

```shell
GOPROXY="https://proxy.golang.org,direct"
```

<!-- fala: A variável GOPROXY contém o endereço HTTPS de proxy ponto golang ponto org, uma vírgula e a palavra direct. A primeira tentativa usa o proxy público. A segunda opção é ir diretamente ao repositório. -->

Para saber mais sobre a variável de ambiente `GOPROXY`, inclusive os valores que permitem outros comportamentos, consulte a [referência do comando `go`](https://go.dev/cmd/go/#hdr-Module_downloading_and_verification).

Você pode definir a variável com URLs de outros servidores proxy de módulos, separando os endereços por vírgulas ou por barras verticais.

* Com vírgula, as ferramentas do Go só tentam a próxima URL da lista se a atual retornar o status HTTP 404 ou 410.

  ```shell
  GOPROXY="https://proxy.example.com,https://proxy2.example.com"
  ```

  <!-- fala: O valor de GOPROXY reúne dois endereços HTTPS, proxy ponto example ponto com e proxy dois ponto example ponto com. A vírgula entre eles restringe o uso do segundo endereço aos casos de resposta quatrocentos e quatro ou quatrocentos e dez no primeiro. -->

* Com uma barra vertical, as ferramentas do Go tentam a próxima URL da lista independentemente do código de erro HTTP.

  ```shell
  GOPROXY="https://proxy.example.com|https://proxy2.example.com"
  ```

  <!-- fala: O exemplo usa os mesmos dois proxies, desta vez separados por uma barra vertical. Se o primeiro devolver um erro HTTP, a ferramenta tentará o segundo, seja qual for o código do erro. -->

Muitos módulos Go são desenvolvidos e distribuídos em servidores de controle de versão e proxies de módulos que não estão disponíveis na internet pública. Você pode definir a variável de ambiente `GOPRIVATE` para configurar o comando `go` para baixar e compilar módulos de fontes privadas.

Com a configuração feita, o comando `go` passa a conseguir baixar e compilar módulos dessas fontes.

As variáveis de ambiente `GOPRIVATE` e `GONOPROXY` podem receber listas de padrões *glob* que identificam prefixos de módulos privados que não devem ser solicitados a nenhum proxy. Veja um exemplo.

```shell
GOPRIVATE=*.corp.example.com,*.research.example.com
```

<!-- fala: O valor de GOPRIVATE traz dois padrões separados por vírgula. O primeiro começa com asterisco, ponto, corp ponto example ponto com. O segundo começa com asterisco, ponto, research ponto example ponto com. O asterisco permite identificar os subdomínios correspondentes aos dois prefixos privados. -->
