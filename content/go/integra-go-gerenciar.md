Este tópico explica como instalar várias versões do Go no mesmo computador e como desinstalar o Go.

Para saber mais sobre a instalação, veja também os seguintes assuntos.

- [Download e instalação](https://go.dev/doc/install) mostra o caminho mais simples para instalar o Go e começar a usá-lo.
- [Instalação do Go a partir do código-fonte](https://go.dev/doc/install/source) ensina a obter o código-fonte, compilá-lo no seu computador e executá-lo.

<a name="installing-multiple"></a>
## Como instalar várias versões do Go

Você pode manter várias versões do Go na mesma máquina. Talvez queira, por exemplo, testar o seu código com versões diferentes. A [página de downloads](https://go.dev/dl/) traz a lista de versões que podem ser instaladas dessa forma.

**Observação.** Para usar o método desta página, você precisa ter o [Git](https://git-scm.com/) instalado.

Para instalar outra versão do Go, execute o [comando `go install`](https://go.dev/cmd/go/#hdr-Compile_and_install_packages_and_dependencies) e indique de onde baixar a versão desejada. O exemplo usa a versão 1.10.7.

```shell
go install golang.org/dl/go1.10.7@latest
go1.10.7 download
```

<!-- fala: Primeiro, o go install busca em golang ponto org, barra dê ele, o comando da versão um ponto dez ponto sete. O sufixo arroba latest pede a versão mais recente desse instalador. Depois, execute go um ponto dez ponto sete, seguido de download, para baixar a distribuição. -->

Para executar comandos `go` com a versão que acabou de baixar, acrescente o número da versão ao nome do comando, como no exemplo abaixo.

```console
$ go1.10.7 version
go version go1.10.7 linux/amd64
```

<!-- fala: Digite go um ponto dez ponto sete, espaço, version. Neste exemplo o terminal confirma a versão um ponto dez ponto sete do Go, no Linux, para a arquitetura AMD de sessenta e quatro bits. -->

Quando há várias versões instaladas, consulte o valor de `GOROOT` de cada uma para localizar a pasta da instalação. Por exemplo, execute o comando a seguir.

```shell
go1.10.7 env GOROOT
```

<!-- fala: Peça ao comando go da versão um ponto dez ponto sete que mostre a variável Go Root, usando o subcomando env. A resposta é o caminho da instalação dessa versão. -->

Para desinstalar uma versão que você baixou assim, remova o diretório indicado pela variável de ambiente `GOROOT` daquela versão e o executável `goX.Y.Z` correspondente.

<a name="uninstalling"></a>
## Como desinstalar o Go

Para remover o Go do seu sistema, siga as etapas desta seção.

<a name="remove-config"></a>
### Como remover as configurações e os dados do usuário

O Go guarda as configurações do usuário na pasta `go`, dentro do diretório de configurações do usuário que a função [`os.UserConfigDir`](https://go.dev/pkg/os#UserConfigDir) retorna. Também dá para localizar a pasta do Go pelo arquivo de configuração. Execute `go env GOENV` e veja em qual diretório está o arquivo que o comando indica.

Os arquivos intermediários da compilação ficam no diretório indicado por `go env GOCACHE`. Para removê-los, execute `go clean -cache`.

As dependências baixadas ficam no diretório indicado por `go env GOMODCACHE`. Para removê-las, execute `go clean -modcache`.

O Go coloca os executáveis instalados com `go install` na pasta de binários do Go. Consulte `go env GOBIN` para ver o caminho configurado. Se a variável estiver vazia, o padrão na configuração usual é `$HOME/go/bin`. Para remover esses executáveis, exclua a pasta. Se você incluiu essa pasta em `PATH`, retire a entrada correspondente.

<a name="linux"></a>
### Linux

1. Remova `/usr/local/go`, o diretório de instalação padrão.
2. Retire o caminho de `/usr/local/go` da variável de ambiente `PATH`. No Linux e no FreeBSD, edite `/etc/profile` ou `$HOME/.profile`.
3. Se acrescentou à mão o diretório dos executáveis do Go, em geral `$HOME/go/bin`, ao perfil do shell, remova também essa entrada. Um exemplo é a linha `export PATH="$PATH:$(go env GOPATH)/bin"`.
4. Reinicie todas as sessões de terminal abertas para que a mudança entre em vigor.

<a name="mac"></a>
### Mac

1. Remova `/usr/local/go`, o diretório de instalação padrão.
2. Retire o caminho de `/usr/local/go` da variável de ambiente `PATH`. Se instalou o Go pelo pacote do macOS, remova o arquivo `/etc/paths.d/go`.
3. Se você incluiu manualmente a pasta de binários do Go, geralmente `$HOME/go/bin`, no perfil do shell com uma linha como `export PATH="$PATH:$(go env GOPATH)/bin"`, remova essa entrada.
4. Reinicie todas as sessões de terminal abertas para aplicar as mudanças.

<a name="windows"></a>
### Windows

No Windows, escolha uma das duas formas de remover o Go.

#### Método 1 — Painel de Controle

Esta é a opção mais simples.

1. Abra o **Painel de Controle** e clique duas vezes em **Adicionar ou Remover Programas**.
2. Selecione **Go Programming Language**, clique em **Desinstalar** e siga as orientações na tela.

#### Método 2 — Linha de comando

Para desinstalar pela linha de comando, execute o comando abaixo.

```shell
msiexec /x go{{version}}.windows-{{cpu-arch}}.msi /q
```

<!-- fala: Use o comando msiexec com barra xis para desinstalar. No nome do arquivo MSI do Windows, substitua os campos de versão e de arquitetura pelos da sua instalação. O parâmetro barra quê executa o processo sem abrir as telas do instalador. -->

**Observação.** Esse processo remove automaticamente as variáveis de ambiente do Windows criadas pelo instalador original.
