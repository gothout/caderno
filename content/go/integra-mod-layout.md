Uma dúvida comum de quem está começando em Go é “Como organizo os arquivos e as pastas do meu projeto?”. Este documento dá algumas orientações para ajudar você a responder a essa pergunta. Para aproveitar melhor a leitura, conheça primeiro os fundamentos dos módulos Go. Leia [o tutorial](https://go.dev/doc/tutorial/create-module) e o guia [Como gerenciar o código-fonte de um módulo](https://go.dev/doc/modules/managing-source).

Um projeto Go pode incluir pacotes, programas de linha de comando ou uma combinação dos dois. Este guia está organizado por tipo de projeto.

### Pacote básico

Em um pacote Go básico, todo o código fica no diretório raiz do projeto. O projeto tem um único módulo, que contém um único pacote. O nome do pacote coincide com o último componente do caminho do módulo. Para um pacote bem simples, cuja implementação precisa de apenas um arquivo Go, a estrutura do projeto é a seguinte.

```text
project-root-directory/
  go.mod
  modname.go
  modname_test.go
```

<!-- fala: Na raiz do projeto ficam o arquivo go.mod, a implementação do pacote em modname.go e os testes em modname, sublinhado, test, ponto go. -->

_Os nomes de arquivos e pacotes usados ao longo deste documento são apenas exemplos, escolhidos livremente._

Se esse diretório for enviado a um repositório do GitHub em `github.com/someuser/modname`, a linha `module` do arquivo `go.mod` deverá conter `module github.com/someuser/modname`.

No arquivo `modname.go`, a declaração do pacote fica assim.

```go
package modname

// ... package code here
```

<!-- fala: O arquivo começa com a palavra package e o nome modname. Em seguida vem o código do pacote. -->

Quem quiser usar o pacote poderá importá-lo no código Go com esta declaração de `import`.

```go
import "github.com/someuser/modname"
```

<!-- fala: A declaração import recebe, entre aspas, o caminho completo do módulo. Neste exemplo, github ponto com, barra, someuser, barra, modname. -->

Você pode dividir um pacote Go em vários arquivos, todos no mesmo diretório. Veja um exemplo.

```text
project-root-directory/
  go.mod
  modname.go
  modname_test.go
  auth.go
  auth_test.go
  hash.go
  hash_test.go
```

<!-- fala: Agora a raiz continua com go.mod, modname.go e os testes de modname. Também aparecem auth.go para autenticação e hash.go para hashes, cada um com seu arquivo de testes. -->

Todos os arquivos Go desse diretório declaram `package modname`.

### Comando básico

A estrutura de um programa executável básico, ou ferramenta de linha de comando, depende da complexidade e do tamanho do código. O programa mais simples pode ter apenas um arquivo Go com a definição de `func main`. Em programas maiores, você pode dividir o código em vários arquivos. Todos declaram `package main`.

```text
project-root-directory/
  go.mod
  auth.go
  auth_test.go
  client.go
  main.go
```

<!-- fala: Na raiz ficam go.mod, auth.go com seu arquivo de testes, client.go e main.go. Os arquivos Go fazem parte do mesmo pacote main. -->

Neste exemplo, o arquivo `main.go` contém `func main`, mas isso é só uma convenção. O arquivo principal também pode se chamar `modname.go`, substituindo `modname` por um nome adequado, ou ter qualquer outro nome.

Se esse diretório for enviado a um repositório do GitHub em `github.com/someuser/modname`, a linha `module` de `go.mod` deverá ser esta.

```text
module github.com/someuser/modname
```

<!-- fala: A diretiva module declara o caminho github ponto com, barra, someuser, barra, modname. -->

O usuário deverá conseguir instalar o programa no próprio computador com este comando.

```shell
$ go install github.com/someuser/modname@latest
```

<!-- fala: Execute go install com o caminho completo do módulo seguido de arroba latest. Assim, o Go instala a versão mais recente disponível do programa. -->

### Pacote ou comando com pacotes auxiliares

Em pacotes ou comandos maiores, pode valer a pena separar algumas funcionalidades em pacotes auxiliares. De início, a recomendação é colocá-los em um diretório chamado `internal`. [Isso impede](https://pkg.go.dev/cmd/go#hdr-Internal_Directories) que outros módulos dependam de pacotes que talvez não queiramos expor nem manter para uso externo. Como outros projetos não podem importar código do nosso diretório `internal`, temos liberdade para refatorar a API desses pacotes e reorganizar o código sem quebrar os programas de usuários externos. Para um pacote, a estrutura fica assim.

```text
project-root-directory/
  internal/
    auth/
      auth.go
      auth_test.go
    hash/
      hash.go
      hash_test.go
  go.mod
  modname.go
  modname_test.go
```

<!-- fala: O diretório raiz contém go.mod, modname.go, seu arquivo de testes e a pasta internal. Dentro de internal ficam duas pastas, auth e hash. Cada uma contém o arquivo Go do pacote e seu arquivo de testes. -->

O arquivo `modname.go` declara `package modname`, o arquivo `auth.go` declara `package auth` e assim por diante. Para importar o pacote `auth` em `modname.go`, use a declaração a seguir.

```go
import "github.com/someuser/modname/internal/auth"
```

<!-- fala: A declaração import começa com o caminho do módulo no GitHub e acrescenta barra internal, barra auth. É assim que o pacote da raiz acessa a autenticação interna. -->

A estrutura de um comando com pacotes auxiliares em `internal` é muito parecida. A diferença é que os arquivos Go na raiz declaram `package main`.

### Vários pacotes

Um módulo pode reunir vários pacotes que outros programas podem importar. Cada pacote tem seu próprio diretório, e você pode organizar esses diretórios em uma hierarquia. Veja uma estrutura de projeto possível.

```text
project-root-directory/
  go.mod
  modname.go
  modname_test.go
  auth/
    auth.go
    auth_test.go
    token/
      token.go
      token_test.go
  hash/
    hash.go
  internal/
    trace/
      trace.go
```

<!-- fala: Na raiz ficam go.mod, modname.go e os testes. A pasta auth contém a implementação de autenticação, os testes e uma subpasta token, também com implementação e testes próprios. Há ainda um pacote hash com hash.go e um pacote trace em internal, com o arquivo trace.go. -->

Para lembrar, estamos supondo que a linha `module` em `go.mod` tenha o conteúdo abaixo.

```text
module github.com/someuser/modname
```

<!-- fala: O nome que vem depois de module é o caminho do repositório do GitHub, someuser, barra, modname, a partir de github ponto com. -->

O pacote `modname` fica na raiz, declara `package modname` e pode ser importado assim.

```go
import "github.com/someuser/modname"
```

<!-- fala: Para usar o pacote da raiz, a declaração import recebe o próprio caminho do módulo, sem nenhum outro diretório no fim. -->

Para importar os subpacotes, use os caminhos a seguir.

```go
import "github.com/someuser/modname/auth"
import "github.com/someuser/modname/auth/token"
import "github.com/someuser/modname/hash"
```

<!-- fala: São três declarações de import. Ao caminho do módulo, a primeira acrescenta barra auth, a segunda acrescenta barra auth, barra token e a terceira, barra hash. -->

O pacote `trace`, em `internal/trace`, não pode ser importado de fora desse módulo. Sempre que possível, mantenha os pacotes em `internal`.

### Vários comandos

Quando há vários programas no mesmo repositório, em geral cada um tem um diretório separado.

```text
project-root-directory/
  go.mod
  internal/
    ... shared internal packages
  prog1/
    main.go
  prog2/
    main.go
```

<!-- fala: A raiz contém go.mod, um diretório internal com pacotes internos compartilhados e duas pastas de programas, prog um e prog dois. Cada uma tem seu próprio main.go. -->

Em cada diretório, os arquivos Go do programa declaram `package main`. Um diretório `internal` na raiz pode abrigar pacotes compartilhados por todos os comandos do repositório.

Os usuários podem instalar esses programas da seguinte maneira.

```shell
$ go install github.com/someuser/modname/prog1@latest
$ go install github.com/someuser/modname/prog2@latest
```

<!-- fala: São duas chamadas de go install. Depois do caminho do módulo, use barra prog um, arroba latest para o primeiro programa e barra prog dois, arroba latest para o segundo. Cada chamada instala a versão mais recente do respectivo programa. -->

Uma convenção comum é colocar todos os comandos do repositório em um diretório `cmd`. Em um repositório composto apenas de comandos, essa organização é opcional. Ela é especialmente útil quando o repositório combina comandos e pacotes que podem ser importados, como veremos a seguir.

### Pacotes e comandos no mesmo repositório

Às vezes, um repositório oferece tanto pacotes que você pode importar quanto comandos que pode instalar, todos com funcionalidades relacionadas. Veja uma possível estrutura de projeto para esse tipo de repositório.

```text
project-root-directory/
  go.mod
  modname.go
  modname_test.go
  auth/
    auth.go
    auth_test.go
  internal/
    ... internal packages
  cmd/
    prog1/
      main.go
    prog2/
      main.go
```

<!-- fala: A raiz guarda go.mod, modname.go e os testes. O pacote auth fica em uma pasta própria, com implementação e testes. A pasta internal reúne os pacotes internos. Na pasta cmd ficam prog um e prog dois, cada um com seu main.go. -->

Supondo que o módulo se chame `github.com/someuser/modname`, agora os usuários podem importar pacotes dele.

```go
import "github.com/someuser/modname"
import "github.com/someuser/modname/auth"
```

<!-- fala: O primeiro import usa o caminho do módulo para carregar o pacote da raiz. O segundo termina em barra auth e carrega o pacote de autenticação. -->

Também podem instalar os programas do módulo.

```shell
$ go install github.com/someuser/modname/cmd/prog1@latest
$ go install github.com/someuser/modname/cmd/prog2@latest
```

<!-- fala: Use go install com o caminho do módulo e acrescente barra cmd, barra prog um, arroba latest. Para instalar o outro programa, repita com prog dois. Agora o nome do diretório cmd também faz parte dos dois caminhos. -->

### Projeto de servidor

Go é uma escolha comum para implementar *servidores*. A estrutura desses projetos varia muito por causa dos diversos aspectos do desenvolvimento de servidores. Qual protocolo usar, REST ou gRPC? Como fazer o deploy? Onde ficam os arquivos de frontend, a configuração dos contêineres, os scripts e assim por diante? Aqui, vamos nos concentrar nas partes do projeto escritas em Go.

Em geral, projetos de servidor não oferecem pacotes para uso externo. O servidor costuma ser um binário independente ou um conjunto de binários. Por isso, a recomendação é manter os pacotes Go que implementam a lógica do servidor no diretório `internal`. Além disso, como o projeto provavelmente terá vários outros diretórios com arquivos de outros tipos, é uma boa ideia reunir todos os comandos Go em um diretório `cmd`.

```text
project-root-directory/
  go.mod
  internal/
    auth/
      ...
    metrics/
      ...
    model/
      ...
  cmd/
    api-server/
      main.go
    metrics-analyzer/
      main.go
    ...
  ... the project's other directories with non-Go code
```

<!-- fala: A raiz tem o arquivo go.mod. A pasta internal guarda os pacotes de autenticação, métricas e modelo, nos diretórios auth, metrics e model. A pasta cmd contém o servidor da API e o analisador de métricas, cada um com seu main.go, e pode abrigar outros comandos. Os diretórios com código de outras linguagens convivem com essas pastas na raiz. -->

Se, com o tempo, o repositório do servidor passar a ter pacotes úteis para outros projetos, o melhor é separá-los em módulos próprios.
