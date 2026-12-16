<a name="Introduction"></a>
## Introdução

Neste documento você vai desenvolver um pacote simples de Go dentro de um módulo. Também vai conhecer a [ferramenta go](https://go.dev/cmd/go/), a maneira padrão de buscar, compilar e instalar módulos, pacotes e comandos em Go.

<a name="Organization"></a>
## Organização do código

Os programas Go são organizados em pacotes. Um *pacote* reúne arquivos de código-fonte que ficam na mesma pasta e são compilados juntos. Funções, tipos, variáveis e constantes definidos em um desses arquivos ficam visíveis nos demais arquivos do mesmo pacote.

Um repositório contém um ou mais módulos. Um *módulo* reúne pacotes relacionados de Go que têm suas versões publicadas em conjunto. Em geral, um repositório Go contém um único módulo na raiz. Ali, um arquivo chamado `go.mod` declara o *caminho do módulo*, que serve de prefixo para os caminhos de importação de todos os pacotes daquele módulo. O módulo abrange os pacotes da pasta que contém o `go.mod` e das subpastas dela. Ao encontrar uma subpasta que tenha seu próprio `go.mod`, começa outro módulo.

Você pode compilar o código antes de publicá-lo num repositório remoto. Um módulo pode existir localmente sem fazer parte de um repositório. Mesmo assim, é um bom hábito organizar o código como se fosse publicá-lo um dia.

Além de servir como prefixo dos caminhos de importação, o caminho do módulo indica onde o comando `go` deve procurar para baixá-lo. Por exemplo, para baixar `golang.org/x/tools`, o comando consulta o repositório indicado por `https://golang.org/x/tools`. Veja [como funcionam os caminhos remotos](https://go.dev/cmd/go/#hdr-Remote_import_paths).

O *caminho de importação*, ou *import path*, é a string usada para importar um pacote. Para formá-lo, junte o caminho do módulo à subpasta do pacote dentro dele. O módulo `github.com/google/go-cmp`, por exemplo, contém um pacote na pasta `cmp/`. O caminho de importação é `github.com/google/go-cmp/cmp`. Pacotes da biblioteca padrão não têm prefixo de módulo.

<a name="Command"></a>
## Seu primeiro programa

Para compilar e executar um programa simples, escolha primeiro um caminho de módulo. Vamos usar `example/user/hello`. Crie o arquivo `go.mod` que declara esse caminho.

```console
$ mkdir hello # Alternatively, clone it if it already exists in version control.
$ cd hello
$ go mod init example/user/hello
go: creating new go.mod: module example/user/hello
$ cat go.mod
module example/user/hello

go 1.16
$
```

<!-- fala: Crie a pasta hello, ou clone o projeto se já estiver no controle de versão. Entre na pasta e rode go mod init com o caminho escolhido. Ao abrir o arquivo go ponto mod, você verá o caminho do módulo e a versão da linguagem. -->

A primeira declaração em um arquivo de código-fonte Go precisa ser `package nome`. Para um comando executável, use sempre `package main`.

Agora crie nessa pasta um arquivo chamado `hello.go` com o código a seguir.

```go
package main

import "fmt"

func main() {
    fmt.Println("Hello, world.")
}
```

<!-- fala: O arquivo declara o pacote main e importa fmt. Na função main, o método de impressão escreve uma saudação e pula para a linha seguinte. -->

Você já pode compilar e instalar o programa com a ferramenta `go`.

```console
$ go install example/user/hello
$
```

<!-- fala: Rode go install seguido do caminho do módulo, example barra user barra hello. Uma execução bem-sucedida pode voltar direto ao prompt. -->

O comando compila `hello` e produz um binário executável. Depois instala o binário em `$HOME/go/bin/hello` ou, no Windows, em `%USERPROFILE%\go\bin\hello.exe`.

As [variáveis de ambiente](https://go.dev/cmd/go/#hdr-Environment_variables) `GOPATH` e `GOBIN` controlam a pasta de instalação. Se `GOBIN` estiver definida, os binários vão para essa pasta. Na falta dela, se `GOPATH` estiver definida, os binários vão para a subpasta `bin` da primeira pasta da lista de `GOPATH`. Se nenhuma estiver definida, o destino é a subpasta `bin` do `GOPATH` padrão, que fica em `$HOME/go` ou `%USERPROFILE%\go`.

O comando `go env` permite definir de maneira portátil o valor padrão de uma variável de ambiente para as próximas execuções de `go`.

```console
$ go env -w GOBIN=/somewhere/else/bin
$
```

<!-- fala: A opção de escrita de go env guarda um caminho alternativo para a pasta de binários, na variável GOBIN. -->

Para desfazer uma configuração anterior de `go env -w`, use `go env -u`.

```console
$ go env -u GOBIN
$
```

<!-- fala: Ao executar go env com a opção de remover e o nome GOBIN, você desfaz a configuração gravada no passo anterior. -->

Comandos como `go install` trabalham no contexto do módulo que contém a pasta atual. Se você estiver fora do módulo `example/user/hello`, a instalação do exemplo pode falhar.

Para facilitar, os comandos de `go` aceitam caminhos relativos à pasta de trabalho. Se você não passar um caminho, o pacote da pasta atual será usado. Dentro da nossa pasta de trabalho, os três comandos abaixo são equivalentes.

```console
$ go install example/user/hello
```

<!-- fala: A primeira forma indica o caminho de importação completo. -->

```console
$ go install .
```

<!-- fala: A segunda usa um ponto para indicar a pasta atual. -->

```console
$ go install
```

<!-- fala: A terceira usa apenas go install. O comando assume o pacote da pasta atual. -->

Agora execute o programa para conferir se funciona. Para facilitar a execução dos binários, vamos incluir a pasta de instalação no `PATH`.

```console
# Windows users should consult /wiki/SettingGOPATH
# for setting %PATH%.
$ export PATH=$PATH:$(dirname $(go list -f '{{.Target}}' .))
$ hello
Hello, world.
$
```

<!-- fala: No shell, go list informa o destino do executável e dirname obtém o nome da pasta. Acrescentamos essa pasta ao caminho de busca e rodamos hello. A saída é uma saudação em inglês. No Windows, consulte a página Setting GOPATH indicada no comentário. -->

Se você usa controle de versão, este é um bom momento para iniciar o repositório, adicionar os arquivos e fazer o primeiro commit. Esse passo é opcional. Você pode escrever código em Go mesmo sem usar controle de versão.

```console
$ git init
Initialized empty Git repository in /home/user/hello/.git/
$ git add go.mod hello.go
$ git commit -m "initial commit"
[master (root-commit) 0b4507d] initial commit
 1 file changed, 7 insertion(+)
 create mode 100644 go.mod hello.go
$
```

<!-- fala: O exemplo inicia um repositório Git, adiciona os arquivos go ponto mod e hello ponto go e registra as primeiras mudanças com a mensagem initial commit. -->

Para localizar o repositório de um caminho de módulo, o comando `go` faz uma requisição à URL HTTPS correspondente e lê metadados embutidos na resposta HTML. Consulte [`go help importpath`](https://go.dev/cmd/go/#hdr-Remote_import_paths). Muitos serviços que hospedam código já fornecem esses metadados para repositórios Go. Por isso, em geral, a maneira mais simples de disponibilizar o módulo para outras pessoas é fazer o caminho dele corresponder à URL do repositório.

<a name="ImportingLocal"></a>
### Como importar pacotes do próprio módulo

Vamos escrever um pacote chamado `morestrings` e usá-lo no programa `hello`. Primeiro crie a pasta `$HOME/hello/morestrings` para o pacote. Dentro dela, crie o arquivo `reverse.go` com o conteúdo a seguir.

```go
// Package morestrings implements additional functions to manipulate UTF-8
// encoded strings, beyond what is provided in the standard "strings" package.
package morestrings

// ReverseRunes returns its argument string reversed rune-wise left to right.
func ReverseRunes(s string) string {
    r := []rune(s)
    for i, j := 0, len(r)-1; i < len(r)/2; i, j = i+1, j-1 {
        r[i], r[j] = r[j], r[i]
    }
    return string(r)
}
```

<!-- fala: A função Reverse Runes converte a string em um slice de runas. Um índice começa na primeira posição e outro na última. A cada volta eles trocam os valores das pontas e avançam para o centro. Quando chegam à metade, a função converte o slice de volta para string. -->

Como o nome da função `ReverseRunes` começa com letra maiúscula, ela é [*exportada*](https://go.dev/ref/spec#Exported_identifiers). Outros pacotes que importarem `morestrings` poderão usá-la.

Vamos conferir se o pacote compila com `go build`.

```console
$ cd $HOME/hello/morestrings
$ go build
$
```

<!-- fala: Entre na subpasta morestrings e execute go build. -->

Nesse caso, nenhum arquivo de saída é criado na pasta. O pacote compilado fica no cache local de build.

Agora que sabemos que `morestrings` compila, vamos usá-lo em `hello`. Altere o arquivo original `$HOME/hello/hello.go` para usar o pacote.

```go
package main

import (
    "fmt"

    "example/user/hello/morestrings"
)

func main() {
    fmt.Println(morestrings.ReverseRunes("!oG ,olleH"))
}
```

<!-- fala: O programa principal mantém a importação de fmt e acrescenta o caminho do pacote morestrings. Passamos uma saudação escrita de trás para a frente para a função de inversão e imprimimos o resultado. -->

Instale o programa `hello`.

```console
$ go install example/user/hello
```

<!-- fala: Execute go install com o caminho completo até o pacote do comando hello. -->

Ao rodar a nova versão, você verá outra mensagem, com a ordem dos caracteres invertida.

```console
$ hello
Hello, Go!
```

<!-- fala: O comando hello agora responde Hello, Go, com uma exclamação. -->

<a name="ImportingRemote"></a>
### Como importar pacotes de módulos remotos

Um caminho de importação pode indicar como obter os fontes do pacote com um sistema de controle de versão, como Git ou Mercurial. A ferramenta `go` aproveita isso para buscar automaticamente os pacotes em repositórios remotos. Veja como usar `github.com/google/go-cmp/cmp` no programa.

```go
package main

import (
    "fmt"

    "example/user/hello/morestrings"
    "github.com/google/go-cmp/cmp"
)

func main() {
    fmt.Println(morestrings.ReverseRunes("!oG ,olleH"))
    fmt.Println(cmp.Diff("Hello World", "Hello Go"))
}
```

<!-- fala: Além da inversão de caracteres, o programa agora usa a função Diff do pacote externo para comparar duas strings. A primeira termina com a palavra World e a segunda com a palavra Go. -->

Agora que seu programa depende de um módulo externo, é preciso baixar esse módulo e registrar a versão dele em `go.mod`. O comando `go mod tidy` acrescenta os requisitos de módulo que faltam para os pacotes importados e remove os de módulos que deixaram de ser usados.

```console
$ go mod tidy
go: finding module for package github.com/google/go-cmp/cmp
go: found github.com/google/go-cmp/cmp in github.com/google/go-cmp v0.5.4
$ go install example/user/hello
$ hello
Hello, Go!
  string(
-     "Hello World",
+     "Hello Go",
  )
$ cat go.mod
module example/user/hello

go 1.16

require github.com/google/go-cmp v0.5.4
$
```

<!-- fala: O comando go mod tidy encontra o pacote no módulo de comparação do Google. Reinstalamos e executamos hello. A diferença mostra a primeira frase com um sinal de menos e a nova com um sinal de mais. No arquivo go ponto mod, a linha require indica o módulo e sua versão. -->

As dependências são baixadas automaticamente para a subpasta `pkg/mod` da pasta indicada por `GOPATH`. O conteúdo baixado para uma determinada versão é compartilhado por todos os módulos que exigem aquela versão com `require`. Por isso, o comando `go` marca esses arquivos e pastas como somente leitura. Para remover **todos** os módulos baixados, passe a opção `-modcache` ao comando `go clean`.

```console
$ go clean -modcache
$
```

<!-- fala: Atenção ao alcance deste comando. Go clean com a opção modcache limpa o cache compartilhado de módulos baixados. Só use se essa for a sua intenção. -->

<a name="Testing"></a>
## Testes

O Go oferece um framework de testes leve, composto pelo comando `go test` e pelo pacote `testing`.

Para escrever um teste, crie um arquivo cujo nome termine em `_test.go`. Dentro dele, declare funções chamadas `TestXXX` com a assinatura `func (t *testing.T)`. O framework executa cada uma dessas funções. Se uma delas chamar uma função que registra falha, como `t.Error` ou `t.Fail`, o teste falha.

Acrescente um teste a `morestrings`. Crie `$HOME/hello/morestrings/reverse_test.go` com o código abaixo.

```go
package morestrings

import "testing"

func TestReverseRunes(t *testing.T) {
    cases := []struct {
        in, want string
    }{
        {"Hello, world", "dlrow ,olleH"},
        {"Hello, 世界", "界世 ,olleH"},
        {"", ""},
    }
    for _, c := range cases {
        got := ReverseRunes(c.in)
        if got != c.want {
            t.Errorf("ReverseRunes(%q) == %q, want %q", c.in, got, c.want)
        }
    }
}
```

<!-- fala: A tabela de teste tem três entradas. Uma saudação em inglês, outra com caracteres chineses e uma string vazia. Para cada linha, o teste compara o valor que Reverse Runes devolveu com o esperado. Se forem diferentes, a mensagem de erro mostra a entrada, a resposta e a expectativa. -->

Depois execute o teste com `go test`.

```console
$ cd $HOME/hello/morestrings
$ go test
PASS
ok  	example/user/hello/morestrings 0.165s
$
```

<!-- fala: Volte à pasta de morestrings e rode go test. A palavra pass indica sucesso. Em seguida vêm o caminho do pacote e o tempo gasto. -->

Para mais detalhes, execute [`go help test`](https://go.dev/cmd/go/#hdr-Test_packages) e consulte a [documentação do pacote testing](https://go.dev/pkg/testing/).

<a name="next"></a>
## Próximos passos

Assine a lista [golang-announce](https://groups.google.com/group/golang-announce) para saber quando sair uma versão estável do Go.

Veja [Effective Go](https://go.dev/doc/effective_go.html) para aprender a escrever código claro e de acordo com as convenções da linguagem.

Faça o [Tour de Go](https://go.dev/tour/) para aprender a linguagem em si.

Visite a [página de documentação](https://go.dev/doc/#articles) para encontrar artigos aprofundados sobre a linguagem, suas bibliotecas e ferramentas.

<a name="help"></a>
## Onde pedir ajuda

Para receber ajuda em tempo real, converse com a comunidade no [Slack dos Gophers](https://gophers.slack.com/messages/general/). Você pode [pedir um convite aqui](https://invite.slack.golangbridge.org/).

A lista de e-mails oficial para discutir a linguagem é a [Go Nuts](https://groups.google.com/group/golang-nuts).

Relate bugs no [rastreador de issues do Go](https://go.dev/issue).
