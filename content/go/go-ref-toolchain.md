Seu terminal informa uma versão na pasta pessoal e outra dentro do projeto. Uma **toolchain** reúne o compilador e as demais ferramentas usadas para construir o programa. O comando `go` pode selecionar uma toolchain de acordo com a configuração local e com a versão que o projeto declara.

## Faça um inventário

No Bash, compare as duas versões a partir da raiz do seu módulo.

```bash
go version
GOTOOLCHAIN=local go version
go env GOTOOLCHAIN GOROOT GOMOD GOWORK
go env GOOS GOARCH CGO_ENABLED
```

`local` pede a ferramenta incluída na instalação atual. O modo `auto` permite procurar uma versão mais recente quando o projeto a exige. Se necessário, ela pode ser baixada pela infraestrutura de módulos. Em ambientes sem acesso à rede, a escolha depende do que já está instalado ou disponível em cache. Consulte [gerenciamento de instalações](https://go.dev/doc/manage-install) para manter versões independentes.

No `go.mod`, a diretiva `go` define a versão mínima exigida e participa das regras de linguagem aplicáveis ao módulo. A diretiva `toolchain` sugere uma ferramenta ao trabalhar diretamente nesse módulo. Um arquivo `go.work` ativo também participa da seleção.

```text
module example/leitura

go 1.26.0

toolchain go1.27.4
```

Aqui a biblioteca declara que pode ser construída com Go 1.26.0. Em seleção automática, um ambiente com ferramenta mais antiga pode preferir a sugestão 1.27.4. Se o código importar `encoding/json/v2` sem a antiga opção experimental, reveja a versão mínima. Uma sugestão de ferramenta recente não torna a nova API disponível em todas as versões aceitas pelo módulo.

## Separe ambiente de execução e destino

`GOOS` identifica o sistema operacional do build e `GOARCH` a arquitetura. O programa que você está usando para compilar pode funcionar em outro sistema. Esse processo é chamado **cross-compilation**. Em um package `main` escrito apenas em Go, experimente estes comandos no Bash.

```bash
go tool dist list
GOOS=linux GOARCH=arm64 CGO_ENABLED=0 go build -o leitura-linux-arm64 .
go version -m leitura-linux-arm64
```

A primeira linha lista as combinações suportadas pela ferramenta. A segunda gera um binário para Linux em ARM64. A terceira lê informações de compilação sem executar o binário. Para código que depende de bibliotecas em C, a seleção do destino também exige um compilador C e bibliotecas compatíveis. Desativar cgo pode retirar arquivos indispensáveis.

## Exercício resolvido

Crie em um package de estudo dois arquivos, `nome_linux.go` e `nome_windows.go`, contendo a mesma declaração `const sistema = "..."` com valores diferentes. Antes da declaração inclua a linha `package` correta. Compare `GOOS=linux go list -f '{{.GoFiles}}'` com `GOOS=windows go list -f '{{.GoFiles}}'`. Só o arquivo compatível entra em cada seleção. Para condições mais elaboradas, use um comentário como `//go:build linux && arm64` antes de `package`, separado dele por uma linha vazia.
