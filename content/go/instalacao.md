Ao terminar esta aula, você vai conseguir confirmar a versão de Go no computador e escolher onde salvar o primeiro programa. Se estiver no celular, abra o [Go Playground](https://go.dev/play/) e experimente o programa no fim da página. Os passos de instalação podem ficar para depois.

## O que instalar

Go é o nome da linguagem. Golang é outro termo usado em buscas. Com uma única instalação você recebe o compilador, a biblioteca padrão, o formatador, o executor de testes e o comando `go`, que coordena essas ferramentas.

Antes de instalar qualquer coisa, abra o terminal e faça uma verificação.

```bash
go version
```

Se aparecer algo como `go version go1.27.4 linux/amd64`, o primeiro número indica a versão e o final indica o sistema e a arquitetura. Uma versão já instalada pode servir. Compare a versão com a linha `go` do arquivo `go.mod` do projeto que pretende abrir. Nesta trilha, a referência da linguagem e o tutorial de JSON usam Go 1.27.

Entre em [Downloads do Go](https://go.dev/dl/). Escolha uma versão estável para seu sistema. A arquitetura `amd64` também aparece como x86-64, inclusive em processadores Intel. A opção `arm64` atende, por exemplo, aos Macs com Apple Silicon. Confira a soma SHA-256 publicada ao lado do arquivo se quiser verificar o download.

## Linux

Veja qual é a arquitetura com `uname -m`. Para um computador x86-64, baixe o arquivo `linux-amd64.tar.gz`. Em máquinas aarch64, escolha o arquivo `linux-arm64.tar.gz`.

O [guia oficial](https://go.dev/doc/install) usa `/usr/local/go`. Se já houver uma instalação, identifique primeiro como ela foi instalada. Use o gerenciador de pacotes para cuidar de uma instalação feita pela distribuição. Nunca misture os arquivos de duas versões em uma mesma pasta.

Para estudar sem permissões de administrador, há outra opção. Abra o terminal na pasta do download e extraia o arquivo em uma **pasta nova** da sua conta. No exemplo, substitua o nome do arquivo pelo que você baixou. O segundo comando só roda se a nova pasta puder ser criada.

```bash
mkdir "$HOME/go-estudo" &&
  tar -C "$HOME/go-estudo" -xzf go1.27.4.linux-amd64.tar.gz
export PATH="$HOME/go-estudo/go/bin:$PATH"
go version
```

Se funcionar, acrescente a linha `export PATH` ao perfil do seu shell, como `~/.profile` ou `~/.zshrc`. Caso tenha seguido os passos oficiais em `/usr/local`, use `/usr/local/go/bin` nessa linha.

## macOS

Abra o arquivo com extensão `.pkg` e siga o instalador. Por padrão, a distribuição fica em `/usr/local/go`. O instalador configura o caminho do executável. Feche a janela de terminal antiga, abra uma nova e execute `go version`.

## Windows

Execute o instalador `.msi`, avance pelas instruções e mantenha o local padrão, a menos que tenha motivo para alterá-lo. Feche o terminal já aberto. No menu Iniciar, procure o PowerShell e rode `go version`. Se não encontrar o comando, confira com `where.exe go` se há um executável no caminho do sistema.

## Ferramentas instaladas à parte

As ferramentas instaladas com `go install` ficam em `GOBIN` ou, quando essa opção está vazia, normalmente em `GOPATH/bin`. Confira os dois valores.

```bash
go env GOBIN GOPATH
```

No Linux ou macOS, se `GOBIN` estiver vazio e `GOPATH` apontar para um único diretório, acrescente a linha a seguir ao perfil para acessar os executáveis instalados em sua conta.

```bash
export PATH="$PATH:$(go env GOPATH)/bin"
```

Reabra o terminal e rode `go env GOOS GOARCH GOROOT`. Esses três valores indicam o sistema de destino, a arquitetura e a pasta do Go. Guarde seu código em outra pasta, como `Documentos/projetos`. Não edite a instalação da linguagem para criar um aplicativo.

## Primeiro experimento

No Playground, substitua o exemplo por este programa e pressione **Run**. Se estiver no computador, salve o conteúdo em `ola.go` e rode `go run ola.go` na mesma pasta.

```go
package main

import "fmt"

func main() {
    minutos := 15
    fmt.Printf("Hoje vou estudar Go por %d minutos.\n", minutos)
}
```

## Desafio e resposta

O que muda se você substituir `15` por `30`? Faça uma previsão antes de executar.

A saída passa a ser `Hoje vou estudar Go por 30 minutos.`. O número vem da variável `minutos`. O verbo `%d` reserva o lugar do inteiro na mensagem. O símbolo `\n` termina a linha.

Na próxima aula, você vai abrir um módulo e usar um pacote externo. As instruções com `$` no começo representam o prompt do terminal. Digite apenas o que vem depois dele.
