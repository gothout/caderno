Todo módulo Go é definido por um arquivo `go.mod` que descreve suas propriedades, inclusive de quais outros módulos e de quais versões do Go ele depende.

Entre essas propriedades estão as seguintes.

* O **caminho do módulo** atual. Deve ser um endereço de onde as ferramentas do Go possam baixar o módulo, como o local do repositório do código. Junto com o número de versão, esse caminho serve como identificador único. Ele também é o prefixo do caminho de todos os pacotes do módulo. Para saber como o Go localiza o módulo, consulte a [referência de módulos Go](https://go.dev/ref/mod#vcs-find).
* A **versão mínima do Go** exigida pelo módulo atual.
* Uma lista das versões mínimas dos outros **módulos exigidos** pelo módulo atual.
* Instruções opcionais para **substituir** um módulo exigido por outra versão ou por um diretório local, **excluir** uma versão específica de um módulo exigido ou **ignorar** determinados diretórios do módulo ao procurar pacotes que correspondam a um padrão.

O Go gera um arquivo `go.mod` quando você executa o [comando `go mod init`](https://go.dev/ref/mod#go-mod-init). O exemplo a seguir cria um arquivo `go.mod` e define `example/mymodule` como caminho do módulo.

```shell
$ go mod init example/mymodule
```

<!-- fala: Execute go mod init seguido do caminho example, barra, mymodule. Esse nome ficará registrado no novo arquivo go.mod. -->

Use os comandos `go` para gerenciar as dependências. Eles garantem que os requisitos descritos em `go.mod` continuem consistentes e que o conteúdo do arquivo seja válido. Entre eles estão [`go get`](https://go.dev/ref/mod#go-get), [`go mod tidy`](https://go.dev/ref/mod#go-mod-tidy) e [`go mod edit`](https://go.dev/ref/mod#go-mod-edit).

Para consultar a referência dos comandos `go`, veja [Comando go](https://go.dev/cmd/go/). Você também pode obter ajuda pelo terminal digitando `go help` seguido do _nome do comando_, como em `go help mod tidy`.

**Veja também**

* As ferramentas do Go alteram o arquivo `go.mod` à medida que você as usa para gerenciar dependências. Saiba mais em [Como gerenciar dependências](https://go.dev/doc/modules/managing-dependencies).
* Para conhecer mais detalhes e restrições dos arquivos `go.mod`, consulte a [referência de módulos Go](https://go.dev/ref/mod#go-mod-file).

<a name="example"></a>
## Exemplo

Um arquivo `go.mod` contém diretivas como as do exemplo a seguir. Vamos explicar cada uma delas ao longo desta página.

```text
module example.com/mymodule

go 1.14

require (
    example.com/othermodule v1.2.3
    example.com/thismodule v1.2.3
    example.com/thatmodule v1.2.3
)

replace example.com/thatmodule => ../thatmodule
exclude example.com/thismodule v1.3.0
```

<!-- fala: O arquivo começa com o módulo example ponto com, barra, mymodule e a versão um ponto catorze do Go. O bloco require contém três módulos do domínio example ponto com, chamados othermodule, thismodule e thatmodule. Todos estão na versão v um ponto dois ponto três. Replace substitui thatmodule pelo diretório local vizinho de mesmo nome. Exclude impede o uso da versão v um ponto três ponto zero de thismodule. -->

<a name="module"></a>
## module

Declara o caminho do módulo. Junto com o número de versão, esse caminho identifica o módulo de maneira única. Ele passa a ser o prefixo de importação de todos os pacotes contidos no módulo.

Para saber mais, consulte a [diretiva `module`](https://go.dev/ref/mod#go-mod-file-module) na referência de módulos Go.

<a name="module-syntax"></a>
### Sintaxe

```text
module module-path
```

<!-- fala: A palavra module vem seguida de um espaço e do caminho do módulo. -->

* `module-path` é o caminho do módulo, geralmente o endereço do repositório de onde as ferramentas do Go podem baixá-lo. A partir da v2, o valor precisa terminar com o número da versão major, como `/v2`.

<a name="module-examples"></a>
### Exemplos

Os exemplos usam `example.com` no lugar do domínio de um repositório de onde o módulo poderia ser baixado.

* Declaração de um módulo v0 ou v1.

  ```text
  module example.com/mymodule
  ```

  <!-- fala: Para a versão zero ou um, a linha começa com module e usa o caminho example ponto com, barra, mymodule, sem sufixo de versão. -->

* Caminho de um módulo v2.

  ```text
  module example.com/mymodule/v2
  ```

  <!-- fala: Para a versão dois, a diretiva module usa o mesmo endereço e acrescenta barra v dois ao fim do caminho. -->

<a name="module-notes"></a>
### Observações

O caminho precisa identificar seu módulo de maneira única. Para a maioria dos módulos, o caminho é uma URL em que o comando `go` consegue encontrar o código ou um redirecionamento para ele. Se o módulo nunca for baixado diretamente, o caminho pode ser simplesmente um nome sob seu controle que garanta essa identificação única. O prefixo `example/` também está reservado para exemplos como estes.

Para saber mais, consulte [Como gerenciar dependências](https://go.dev/doc/modules/managing-dependencies#naming_module).

Na prática, o caminho do módulo costuma combinar o domínio do repositório do código-fonte e o caminho até o código do módulo dentro desse repositório. O comando `go` se baseia nesse formato ao baixar versões de módulos para resolver as dependências de quem os usa.

Mesmo que, de início, você não pretenda disponibilizar o módulo para uso em outros projetos, usar o caminho do repositório é uma boa prática. Assim, você evita precisar renomear o módulo se decidir publicá-lo mais tarde.

Se ainda não souber onde o repositório do módulo vai ficar, considere usar temporariamente um substituto seguro. Pode ser um domínio que pertence a você ou outro nome sob seu controle, como o nome da empresa, seguido de um caminho derivado do nome do módulo ou do diretório de código-fonte. Saiba mais em [Como gerenciar dependências](https://go.dev/doc/modules/managing-dependencies#naming_module).

Por exemplo, se você estiver desenvolvendo em um diretório `stringtools`, o caminho temporário do módulo pode ser `<company-name>/stringtools`. No exemplo a seguir, substitua _company-name_ pelo nome da sua empresa.

```shell
go mod init <company-name>/stringtools
```

<!-- fala: Execute go mod init com o nome da empresa seguido de barra stringtools. O texto entre os sinais de menor e maior é apenas um marcador. Troque esse trecho pelo nome que você controla. -->

<a name="go"></a>
## go

Indica que o código do módulo foi escrito levando em conta as regras de funcionamento da versão do Go especificada pela diretiva.

Para saber mais, consulte a [diretiva `go`](https://go.dev/ref/mod#go-mod-file-go) na referência de módulos Go.

<a name="go-syntax"></a>
### Sintaxe

```text
go minimum-go-version
```

<!-- fala: Depois da palavra go, informe a versão mínima do Go exigida pelo módulo. -->

* `minimum-go-version` é a versão mínima de Go necessária para compilar os pacotes deste módulo.

<a name="go-examples"></a>
### Exemplos

* O módulo precisa ser executado com Go 1.14 ou posterior.

  ```text
  go 1.14
  ```

  <!-- fala: A linha go um ponto catorze especifica a versão um ponto catorze do Go. -->

<a name="go-notes"></a>
### Observações

A diretiva `go` define a versão mínima do Go necessária para usar este módulo. Antes do Go 1.21, essa diretiva servia apenas de orientação. Agora ela é obrigatória. As toolchains do Go, ou conjuntos de ferramentas de desenvolvimento, se recusam a usar módulos que declarem uma versão do Go mais nova que a delas.

A diretiva `go` é um dos dados usados para escolher qual toolchain executar. Consulte [Toolchains do Go](https://go.dev/doc/toolchain) para saber mais.

A diretiva `go` afeta o uso de novos recursos da linguagem.

* Nos pacotes do módulo, o compilador rejeita o uso de recursos da linguagem introduzidos depois da versão indicada na diretiva `go`. Por exemplo, se o módulo declarar `go 1.12`, seus pacotes não poderão usar literais numéricos como `1_000_000`, introduzidos no Go 1.13.
* Se uma versão mais antiga do Go encontrar um erro ao compilar um pacote do módulo, a mensagem de erro informa que o módulo foi escrito para uma versão mais recente. Por exemplo, suponha que o módulo declare `go 1.13` e um dos pacotes use o literal numérico `1_000_000`. Ao compilar esse pacote com o Go 1.12, o compilador avisa que o código foi escrito para o Go 1.13.

A diretiva `go` também afeta o comportamento do comando `go`.

* A partir de `go 1.14`, é possível usar [vendoring](https://go.dev/ref/mod#vendoring) automático. Se o arquivo `vendor/modules.txt` existir e estiver consistente com `go.mod`, não é preciso passar explicitamente a opção `-mod=vendor`.
* A partir de `go 1.16`, o padrão de pacotes `all` inclui apenas os pacotes importados, direta ou indiretamente, pelos pacotes e testes do [módulo principal](https://go.dev/ref/mod#glos-main-module). É o mesmo conjunto de pacotes que [`go mod vendor`](https://go.dev/ref/mod#go-mod-vendor) preserva desde a introdução dos módulos. Nas versões anteriores, `all` inclui também os testes dos pacotes importados pelos pacotes do módulo principal, os testes dos pacotes importados por esses testes e assim por diante.
* A partir de `go 1.17`, valem as regras a seguir.
  * O arquivo `go.mod` inclui uma [diretiva `require`](https://go.dev/ref/mod#go-mod-file-require) explícita para cada módulo que forneça algum pacote importado, mesmo indiretamente, por um pacote ou teste do módulo principal. Em `go 1.16` e nas versões anteriores, uma dependência indireta só entra no arquivo se, sem ela, a [seleção de versão mínima](https://go.dev/ref/mod#minimal-version-selection) escolhesse outra versão. Essas informações adicionais permitem a [poda do grafo de módulos](https://go.dev/ref/mod#graph-pruning) e o [carregamento de módulos sob demanda](https://go.dev/ref/mod#lazy-loading).
  * Como a quantidade de dependências marcadas com `// indirect` pode ser bem maior do que nas versões anteriores de `go`, as dependências indiretas ficam em um bloco separado no arquivo `go.mod`.
  * `go mod vendor` omite os arquivos `go.mod` e `go.sum` das dependências copiadas para `vendor`. Assim, quando você executa o comando `go` em um subdiretório de `vendor`, ele consegue identificar o módulo principal correto.
  * `go mod vendor` registra em `vendor/modules.txt` a versão de `go` que está no arquivo `go.mod` de cada dependência.
* A partir de `go 1.21`, também valem estas regras.
  * A linha `go` declara uma versão mínima obrigatória do Go para usar o módulo.
  * A versão na linha `go` precisa ser maior ou igual à versão da linha `go` de cada uma das dependências.
  * O comando `go` deixa de tentar manter a compatibilidade com a versão imediatamente anterior do Go.
  * O comando `go` passa a ter mais cuidado ao preservar no arquivo `go.sum` os checksums dos arquivos `go.mod`.

Um arquivo `go.mod` pode ter no máximo uma diretiva `go`. Se ela estiver ausente, a maioria dos comandos adicionará uma diretiva `go` com a versão atual do Go.

<a name="toolchain"></a>
## toolchain

Declara uma toolchain do Go sugerida para uso com este módulo. Só tem efeito quando este é o módulo principal e a toolchain padrão é mais antiga que a sugerida.

Para saber mais, consulte [Toolchains do Go](https://go.dev/doc/toolchain) e a [diretiva `toolchain`](https://go.dev/ref/mod/#go-mod-file-toolchain) na referência de módulos Go.

<a name="toolchain-syntax"></a>
### Sintaxe

```text
toolchain toolchain-name
```

<!-- fala: A diretiva começa com a palavra toolchain seguida do nome da toolchain sugerida. -->

* `toolchain-name` é o nome da toolchain do Go sugerida. O nome padrão para uma versão V do Go segue o formato `goV`, como em `go1.21.0` e `go1.18rc1`. O valor especial `default` desativa a troca automática de toolchain.

<a name="toolchain-examples"></a>
### Exemplos

* Sugerir o uso do Go 1.21.0 ou mais recente.

  ```text
  toolchain go1.21.0
  ```

  <!-- fala: A palavra toolchain é seguida de go um ponto vinte e um ponto zero. O nome da ferramenta é escrito sem espaço entre go e o número. -->

<a name="toolchain-notes"></a>
### Observações

Consulte [Toolchains do Go](https://go.dev/doc/toolchain) para entender em detalhes como a linha `toolchain` influencia a escolha da toolchain do Go.

<a name="godebug"></a>
## godebug

Indica as configurações padrão de [GODEBUG](https://go.dev/doc/godebug) que devem ser aplicadas aos pacotes `main` deste módulo. Elas têm prioridade sobre os padrões da toolchain, mas as linhas explícitas `//go:debug` nos pacotes `main` têm prioridade sobre elas.

<a name="godebug-syntax"></a>
### Sintaxe

```text
godebug debug-key=debug-value
```

<!-- fala: Depois da palavra godebug, escreva a chave da configuração, um sinal de igual e o valor desejado. -->

* `debug-key` é o nome da configuração a aplicar. O [histórico de GODEBUG](https://go.dev/doc/godebug#history) lista as configurações e as versões em que foram introduzidas.
* `debug-value` é o valor atribuído à configuração. Salvo indicação em contrário, use `0` para desativar e `1` para ativar o comportamento indicado.

<a name="godebug-examples"></a>
### Exemplos

* Usar o novo comportamento `asynctimerchan=0` da versão 1.23.

  ```text
  godebug asynctimerchan=0
  ```

  <!-- fala: A diretiva godebug define a chave asynctimerchan com o valor zero. Assim, usa o novo comportamento dos canais de timers introduzido no Go um ponto vinte e três. -->

* Usar as configurações padrão de GODEBUG do Go 1.21, mas preservar o comportamento antigo de `panicnil=1`.

  ```text
  godebug (
      default=go1.21
      panicnil=1
  )
  ```

  <!-- fala: Neste bloco godebug, a primeira linha define default como go um ponto vinte e um. A segunda define panicnil como um para preservar o comportamento antigo dessa configuração específica. -->

<a name="godebug-notes"></a>
### Observações

As configurações de GODEBUG só se aplicam à compilação de pacotes `main` e de binários de teste do módulo atual. Elas não têm efeito quando o módulo é usado como dependência.

Para saber mais sobre compatibilidade com versões anteriores, consulte [Go, compatibilidade com versões anteriores e GODEBUG](https://go.dev/doc/godebug).

<a name="require"></a>
## require

Declara um módulo como dependência do módulo atual e especifica a versão mínima exigida dessa dependência.

Para saber mais, consulte a [diretiva `require`](https://go.dev/ref/mod#go-mod-file-require) na referência de módulos Go.

<a name="require-syntax"></a>
### Sintaxe

```text
require module-path module-version
```

<!-- fala: Depois da palavra require, escreva o caminho do módulo e, separado por um espaço, o número da versão exigida. -->

* `module-path` é o caminho do módulo. Geralmente, combina o domínio do repositório do código-fonte com o nome do módulo. Para versões a partir de v2, o valor precisa terminar com o número da versão major, como `/v2`.
* `module-version` é a versão do módulo. Pode ser o número de uma versão lançada, como `v1.2.3`, ou uma pseudo-versão gerada pelo Go, como `v0.0.0-20200921210052-fa0125251cc4`.

<a name="require-examples"></a>
### Exemplos

* Exigir a versão publicada v1.2.3.

  ```text
  require example.com/othermodule v1.2.3
  ```

  <!-- fala: A diretiva require pede o módulo example ponto com, barra, othermodule, na versão v um ponto dois ponto três. -->

* Exigir uma versão que ainda não tem tag no repositório usando uma pseudo-versão gerada pelas ferramentas do Go.

  ```text
  require example.com/othermodule v0.0.0-20200921210052-fa0125251cc4
  ```

  <!-- fala: A diretiva require pede o mesmo othermodule. A pseudo-versão começa em v zero ponto zero ponto zero, traz a data e a hora do commit em UTC, vinte e um de setembro de dois mil e vinte às vinte e uma horas, zero minutos e cinquenta e dois segundos, e termina com os doze caracteres iniciais do hash do commit. -->

<a name="require-notes"></a>
### Observações

Quando você executa um comando `go` como `go get`, o Go insere diretivas `require` para cada módulo que contém pacotes importados. Se o módulo ainda não tiver uma tag no repositório, o Go gera um número de pseudo-versão durante a execução do comando e o atribui ao módulo.

Você pode usar a [diretiva `replace`](https://go.dev/doc/modules/gomod-ref#replace) para instruir o Go a buscar um módulo exigido em um local diferente do repositório original.

Para saber mais sobre números de versão, consulte [Como numerar as versões de um módulo](https://go.dev/doc/modules/version-numbers).

Para saber mais sobre gerenciamento de dependências, consulte os seguintes tópicos.

* [Como adicionar uma dependência](https://go.dev/doc/modules/managing-dependencies#adding_dependency)
* [Como obter uma versão específica de uma dependência](https://go.dev/doc/modules/managing-dependencies#getting_version)
* [Como descobrir quais atualizações estão disponíveis](https://go.dev/doc/modules/managing-dependencies#discovering_updates)
* [Como atualizar uma dependência ou voltar a uma versão anterior](https://go.dev/doc/modules/managing-dependencies#upgrading)
* [Como sincronizar as dependências do código](https://go.dev/doc/modules/managing-dependencies#synchronizing)

<a name="tool"></a>
## tool

Adiciona um pacote como dependência do módulo atual e permite executá-lo com `go tool` quando o diretório de trabalho estiver dentro desse módulo.

<a name="tool-syntax"></a>
### Sintaxe

```text
tool package-path
```

<!-- fala: A palavra tool vem seguida do caminho do pacote que implementa a ferramenta. -->

* `package-path` é o caminho do pacote da ferramenta. Ele combina o caminho do módulo que contém a ferramenta com o caminho, possivelmente vazio, até o pacote que a implementa dentro do módulo.

<a name="tool-examples"></a>
### Exemplos

* Declarar uma ferramenta implementada no módulo atual.

  ```text
  module example.com/mymodule

  tool example.com/mymodule/cmd/mytool
  ```

  <!-- fala: O módulo é example ponto com, barra, mymodule. A diretiva tool usa esse caminho seguido de barra cmd, barra mytool. O pacote da ferramenta está dentro do próprio módulo. -->

* Declarar uma ferramenta implementada em um módulo separado.

  ```text
  module example.com/mymodule

  tool example.com/atool/cmd/atool

  require example.com/atool v1.2.3
  ```

  <!-- fala: O módulo atual continua sendo mymodule. A diretiva tool aponta para example ponto com, barra, atool, barra cmd, barra atool. Como a ferramenta vem de outro módulo, a diretiva require exige o módulo atool na versão v um ponto dois ponto três. -->

<a name="tool-notes"></a>
### Observações

Você pode usar `go tool` para executar as ferramentas declaradas no módulo informando o caminho completo do pacote ou, se não houver ambiguidade, apenas o último componente do caminho. No primeiro exemplo acima, você poderia executar `go tool mytool` ou `go tool example.com/mymodule/cmd/mytool`.

No modo workspace, você pode usar `go tool` para executar uma ferramenta declarada em qualquer módulo do workspace.

As ferramentas são compiladas com o mesmo grafo de módulos usado pelo próprio módulo. Para selecionar a versão do módulo que implementa a ferramenta, é necessária uma [diretiva `require`](https://go.dev/doc/modules/gomod-ref#require). As [diretivas `replace`](https://go.dev/doc/modules/gomod-ref#replace) e [`exclude`](https://go.dev/doc/modules/gomod-ref#exclude) também se aplicam à ferramenta e às dependências dela.

Para saber mais, consulte [Ferramentas como dependências](https://go.dev/doc/modules/managing-dependencies#tools).

<a name="replace"></a>
## replace

Substitui o conteúdo de uma versão específica de um módulo, ou de todas as versões, pelo conteúdo de outra versão de módulo ou de um diretório local. Ao resolver a dependência, as ferramentas do Go usarão o caminho de substituição.

Para saber mais, consulte a [diretiva `replace`](https://go.dev/ref/mod#go-mod-file-replace) na referência de módulos Go.

<a name="replace-syntax"></a>
### Sintaxe

```text
replace module-path [module-version] => replacement-path [replacement-version]
```

<!-- fala: Depois de replace, indique o caminho do módulo e, se quiser, a versão que deve ser substituída. Em seguida vem uma seta formada por um sinal de igual e um sinal de maior. À direita, coloque o caminho que vai entrar no lugar do original e, quando se aplicar, a versão substituta. -->

* `module-path` é o caminho do módulo que será substituído.
* `module-version` é opcional e indica uma versão específica a substituir. Se você omitir esse número, todas as versões do módulo serão substituídas pelo conteúdo indicado à direita da seta.
* `replacement-path` é o caminho em que o Go deve procurar o módulo exigido. Pode ser o caminho de um módulo ou o caminho de um diretório no sistema de arquivos local que contém o módulo substituto. Se for o caminho de um módulo, você precisa informar um valor para `replacement-version`. Se for um caminho local, não pode informar `replacement-version`.
* `replacement-version` é a versão do módulo substituto. Só é possível informar essa versão quando `replacement-path` é o caminho de um módulo, e não um diretório local.

<a name="replace-examples"></a>
### Exemplos

* **Substituir por um fork do repositório do módulo**

  No exemplo a seguir, qualquer versão de `example.com/othermodule` é substituída pelo fork especificado.

  ```text
  require example.com/othermodule v1.2.3

  replace example.com/othermodule => example.com/myfork/othermodule v1.2.3-fixed
  ```

  <!-- fala: Require pede othermodule na versão v um ponto dois ponto três. Na diretiva replace, o caminho original aparece sem versão à esquerda da seta. Assim, qualquer versão de othermodule dá lugar ao fork em example ponto com, barra, myfork, barra, othermodule, na versão v um ponto dois ponto três, hífen, fixed. -->

  Ao substituir o caminho de um módulo por outro, mantenha as declarações de importação dos pacotes do módulo que está substituindo.

  Para saber mais sobre o uso de um fork, consulte [Como usar o código de um módulo externo a partir do seu fork](https://go.dev/doc/modules/managing-dependencies#external_fork).

* **Substituir por outro número de versão**

  O exemplo a seguir determina que a versão v1.2.3 deve ser usada no lugar de qualquer outra versão do módulo.

  ```text
  require example.com/othermodule v1.2.2

  replace example.com/othermodule => example.com/othermodule v1.2.3
  ```

  <!-- fala: Require pede a versão v um ponto dois ponto dois de othermodule. A diretiva replace usa o mesmo caminho dos dois lados da seta. À esquerda, não limita a versão a substituir. À direita, fixa a versão v um ponto dois ponto três. -->

  Já o próximo exemplo substitui a versão v1.2.5 pela v1.2.3 do mesmo módulo.

  ```text
  replace example.com/othermodule v1.2.5 => example.com/othermodule v1.2.3
  ```

  <!-- fala: Agora a diretiva replace informa o número dos dois lados da seta. Apenas a versão v um ponto dois ponto cinco de othermodule dá lugar à v um ponto dois ponto três. -->

* **Substituir por código local**

  O exemplo a seguir determina que um diretório local deve substituir todas as versões do módulo.

  ```text
  require example.com/othermodule v1.2.3

  replace example.com/othermodule => ../othermodule
  ```

  <!-- fala: Require declara a versão v um ponto dois ponto três de othermodule. Replace usa o caminho original sem número de versão e aponta para a pasta othermodule no diretório pai. Todas as versões dão lugar a essa cópia local. -->

  O próximo exemplo determina que o diretório local deve substituir apenas a versão v1.2.5.

  ```text
  require example.com/othermodule v1.2.5

  replace example.com/othermodule v1.2.5 => ../othermodule
  ```

  <!-- fala: Require e o lado esquerdo de replace informam a mesma versão, v um ponto dois ponto cinco de othermodule. Por isso, só essa versão é redirecionada para o diretório vizinho othermodule. -->

  Para saber mais sobre o uso de uma cópia local, consulte [Como usar o código de um módulo em um diretório local](https://go.dev/doc/modules/managing-dependencies#local_directory).

<a name="replace-notes"></a>
### Observações

Use a diretiva `replace` para substituir temporariamente um caminho de módulo por outro quando quiser que o Go use esse outro caminho para encontrar o código-fonte. Isso redireciona a busca para o local da substituição. Você não precisa alterar os caminhos de importação dos pacotes para usar o novo caminho.

Use as diretivas `exclude` e `replace` para controlar a resolução de dependências durante a compilação do módulo atual. Os módulos que dependem do módulo atual ignoram essas diretivas.

A diretiva `replace` pode ser útil nas situações abaixo.

* Você está desenvolvendo um módulo novo cujo código ainda não está no repositório. Quer fazer testes com clientes que usem uma versão local.
* Você identificou um problema em uma dependência, clonou o repositório dela e está testando uma correção com o repositório local.

Uma diretiva `replace` sozinha não adiciona um módulo ao [grafo de módulos](https://go.dev/ref/mod#glos-module-graph). Também é necessária uma [diretiva `require`](https://go.dev/doc/modules/gomod-ref#require) que se refira à versão substituída. Ela pode estar no `go.mod` do módulo principal ou no `go.mod` de uma dependência. Se não tiver uma versão específica para substituir, você pode usar uma versão fictícia, como no exemplo abaixo. Tenha em mente que isso quebrará os módulos que dependem do seu, já que as diretivas `replace` só são aplicadas no módulo principal.

```text
require example.com/mod v0.0.0-replace

replace example.com/mod v0.0.0-replace => ./mod
```

<!-- fala: Require exige o módulo example ponto com, barra, mod em uma versão fictícia, v zero ponto zero ponto zero, hífen, replace. A diretiva replace substitui essa versão exata pelo subdiretório local ponto, barra, mod. -->

Para saber mais sobre a substituição de um módulo exigido, inclusive como fazer a mudança com as ferramentas do Go, consulte os tópicos a seguir.

* [Como usar o código de um módulo externo a partir do seu fork](https://go.dev/doc/modules/managing-dependencies#external_fork)
* [Como usar o código de um módulo em um diretório local](https://go.dev/doc/modules/managing-dependencies#local_directory)

Para saber mais sobre números de versão, consulte [Como numerar as versões de um módulo](https://go.dev/doc/modules/version-numbers).

<a name="exclude"></a>
## exclude

Especifica um módulo ou uma versão de módulo a excluir do grafo de dependências do módulo atual.

Para saber mais, consulte a [diretiva `exclude`](https://go.dev/ref/mod#go-mod-file-exclude) na referência de módulos Go.

<a name="exclude-syntax"></a>
### Sintaxe

```text
exclude module-path module-version
```

<!-- fala: A palavra exclude é seguida pelo caminho do módulo e pelo número da versão que deve ficar de fora. -->

* `module-path` é o caminho do módulo a excluir.
* `module-version` é a versão específica a excluir.

<a name="exclude-example"></a>
### Exemplo

* Excluir a versão v1.3.0 de `example.com/theirmodule`.

  ```text
  exclude example.com/theirmodule v1.3.0
  ```

  <!-- fala: A diretiva exclude aponta para example ponto com, barra, theirmodule e especifica a versão v um ponto três ponto zero. -->

<a name="exclude-notes"></a>
### Observações

Use a diretiva `exclude` para excluir uma versão específica de um módulo que é exigido indiretamente, mas que, por algum motivo, não pode ser carregado. Por exemplo, você pode usá-la para excluir uma versão com checksum inválido.

Use as diretivas `exclude` e `replace` para controlar a resolução de dependências durante a compilação do módulo atual, ou seja, do módulo principal que você está compilando. Os módulos que dependem dele ignoram essas diretivas.

Também é possível excluir um módulo com o comando [`go mod edit`](https://go.dev/ref/mod#go-mod-edit), como neste exemplo.

```shell
go mod edit -exclude=example.com/theirmodule@v1.3.0
```

<!-- fala: Execute go mod edit com a opção menos exclude, um sinal de igual e o caminho example ponto com, barra, theirmodule, seguido de arroba v um ponto três ponto zero. O comando registra a exclusão dessa versão no arquivo go.mod. -->

Para saber mais sobre números de versão, consulte [Como numerar as versões de um módulo](https://go.dev/doc/modules/version-numbers).

<a name="retract"></a>
## retract

Indica que uma versão ou um intervalo de versões do módulo definido por `go.mod` não deve ser usado como dependência. A diretiva `retract` é útil quando uma versão foi publicada antes da hora ou quando se descobriu um problema grave depois da publicação.

Para saber mais, consulte a [diretiva `retract`](https://go.dev/ref/mod#go-mod-file-retract) na referência de módulos Go.

<a name="retract-syntax"></a>
### Sintaxe

```text
retract version // rationale
retract [version-low,version-high] // rationale
```

<!-- fala: Para retirar a recomendação de uma versão, escreva retract seguido da versão. Para um intervalo, coloque as versões inicial e final entre colchetes, separadas por vírgula. Em qualquer dos formatos, você pode explicar o motivo depois de duas barras. -->

* `version` é uma versão individual a retirar.
* `version-low` é o limite inferior do intervalo de versões a retirar.
* `version-high` é o limite superior do intervalo de versões a retirar. O intervalo inclui tanto `version-low` quanto `version-high`.
* `rationale` é um comentário opcional que explica o motivo da retirada. Pode aparecer em mensagens para o usuário.

<a name="retract-example"></a>
### Exemplo

* Retirar uma única versão.

  ```text
  retract v1.1.0 // Published accidentally.
  ```

  <!-- fala: A diretiva retract marca a versão v um ponto um ponto zero. O comentário explica que ela foi publicada por engano. -->

* Retirar um intervalo de versões.

  ```text
  retract [v1.0.0,v1.0.5] // Build broken on some platforms.
  ```

  <!-- fala: A diretiva retract abrange todas as versões de v um ponto zero ponto zero até v um ponto zero ponto cinco, inclusive as duas pontas. O comentário informa que a compilação falha em algumas plataformas. -->

<a name="retract-notes"></a>
### Observações

Use a diretiva `retract` para indicar que uma versão anterior do seu módulo não deve ser usada. Comandos como `go get` e `go mod tidy` não atualizarão automaticamente as dependências dos usuários para uma versão retirada. Ela também não aparecerá como atualização disponível em `go list -m -u`.

As versões retiradas devem continuar disponíveis para que as pessoas que já dependem delas consigam compilar seus pacotes. Mesmo que você exclua uma versão retirada do repositório de origem, ela pode continuar disponível em espelhos como [proxy.golang.org](https://proxy.golang.org). Quem depende de versões retiradas pode receber um aviso ao executar `go get` ou `go list -m -u` nos módulos relacionados.

O comando `go` descobre quais versões foram retiradas lendo as diretivas `retract` do arquivo `go.mod` da versão mais recente do módulo. Para determinar qual é a versão mais recente, ele segue esta ordem de preferência.

1. A versão oficial de maior número, se houver.
2. A versão de pré-lançamento de maior número, se houver.
3. Uma pseudo-versão correspondente ao commit mais recente da branch padrão do repositório.

Ao acrescentar uma diretiva de retirada, quase sempre você precisará criar uma tag com uma versão nova e mais alta. Assim, o comando encontrará a diretiva na versão mais recente do módulo.

Você pode publicar uma versão cuja única finalidade seja informar quais versões foram retiradas. Nesse caso, a nova versão também pode retirar a si própria.

Por exemplo, se você criou a tag `v1.0.0` por engano, pode criar a tag `v1.0.1` com as seguintes diretivas.

```text
retract v1.0.0 // Published accidentally.
retract v1.0.1 // Contains retraction only.
```

<!-- fala: A primeira linha usa retract para marcar a versão v um ponto zero ponto zero, publicada por engano. A segunda faz o mesmo com a própria versão v um ponto zero ponto um, explicando que ela só contém as instruções de retirada. -->

Infelizmente, uma vez publicada, a versão não pode ser alterada. Se você depois apontar a tag `v1.0.0` para outro commit, o comando `go` poderá detectar uma divergência de checksum em `go.sum` ou no [banco de dados de checksums](https://go.dev/ref/mod#checksum-database).

As versões retiradas normalmente não aparecem na saída de `go list -m -versions`, mas é possível mostrá-las com a opção `-retracted`. Para saber mais, consulte [`go list -m`](https://go.dev/ref/mod#go-list-m) na referência de módulos Go.

<a name="ignore"></a>
## ignore

Especifica caminhos de diretórios dentro do módulo que o comando `go` deve ignorar ao procurar correspondências com padrões de pacotes.

Para saber mais, consulte a [diretiva `ignore`](https://go.dev/ref/mod#go-mod-file-ignore) na referência de módulos Go.

<a name="ignore-syntax"></a>
### Sintaxe

```text
ignore path
```

<!-- fala: A palavra ignore vem seguida do caminho que o comando go deve ignorar. -->

* `path` é um caminho com componentes separados por barras. Se começar com `./`, será interpretado em relação ao diretório raiz do módulo. Caso contrário, qualquer diretório com esse nome será ignorado, em qualquer nível dentro do módulo.

<a name="ignore-examples"></a>
### Exemplos

* Ignorar um diretório local em relação à raiz do módulo.

  ```text
  ignore ./node_modules
  ```

  <!-- fala: A diretiva ignore recebe ponto, barra, node, sublinhado, modules. O ponto e a barra indicam que o diretório node_modules fica na raiz do módulo. -->

* Ignorar todos os diretórios chamados `generated` em qualquer lugar do módulo.

  ```text
  ignore generated
  ```

  <!-- fala: Depois da palavra ignore, aparece apenas generated. Sem o prefixo ponto e barra, o nome vale em qualquer nível do módulo. -->

* Ignorar vários caminhos com um bloco.

  ```text
  ignore (
      static
      content/html
      ./third_party/javascript
  )
  ```

  <!-- fala: A diretiva ignore abre um bloco entre parênteses com três linhas. A primeira contém static. A segunda, content, barra, html. A terceira começa com ponto, barra, e continua com third, sublinhado, party, barra, javascript. Esse último caminho é relativo à raiz do módulo. -->

<a name="ignore-notes"></a>
### Observações

Use a diretiva `ignore` para impedir que o comando `go` encontre pacotes em diretórios gerados ou com arquivos de outras linguagens ao usar padrões com curingas como `./...`. Os diretórios ignorados e o conteúdo deles ficam de fora da seleção por padrões de pacotes, mas continuam presentes na árvore de arquivos do módulo.

A diretiva `ignore` só se aplica no arquivo `go.mod` do módulo principal. Ela não tem efeito nos arquivos `go.mod` das dependências.
