Um **workspace** permite que o comando `go` trate vários módulos em desenvolvimento como principais ao mesmo tempo. Você edita a biblioteca de calendário e testa a aplicação que a utiliza antes de publicar uma versão.

## Identifique o ambiente ativo

```bash
go env GOWORK
go env GOMOD
```

O primeiro comando revela qual arquivo `go.work` está influenciando o projeto. O segundo localiza o `go.mod` da pasta atual. A procura automática por `go.work` pode alcançar uma pasta acima do seu repositório.

A referência mostra um workspace com dois módulos e uma substituição.

```text
go 1.23.0

use ./my/first/thing
use ./my/second/thing

replace example.com/bad/thing v1.4.5 => example.com/good/thing v1.4.5
```

Cada `use` aponta para um diretório que contém `go.mod`. A diretiva `go` do workspace precisa acomodar a versão exigida pelos módulos participantes. `toolchain` pode sugerir uma ferramenta e `godebug` pode configurar padrões de compatibilidade.

## Substituições e versões

Uma regra `replace` no `go.work` resolve uma substituição para o conjunto. Isso é útil quando dois módulos têm regras incompatíveis para o mesmo caminho. A [seleção mínima de versões](mod-selecao.md) passa a considerar o conjunto de módulos principais.

O comando `go work sync` calcula a lista do workspace e pode atualizar requisitos dos módulos participantes. Confira o diff antes e depois. Para verificar se uma aplicação funciona fora do workspace, execute o teste na pasta dela.

```bash
GOWORK=off go test ./...
```

Essa sintaxe vale em shells como Bash. Uma falha pode indicar uma dependência que só existe na sua máquina ou uma versão local mais recente que a publicada.

## Compatibilidade com projetos antigos

Alguns repositórios publicavam versões principais acima de um antes de adotar módulos. Em determinadas condições, o comando Go pode apresentar uma versão como `v2.3.0+incompatible` sem o sufixo `/v2` no caminho. O marcador descreve uma exceção de compatibilidade histórica. Verifique o histórico e os imports antes de adotar essa versão.

O suporte chamado **minimal module compatibility** ajudou projetos antigos baseados em `GOPATH` a encontrar bibliotecas que passaram a usar caminhos versionados. Ao trabalhar em um projeto atual, comece pela declaração `module` do código de origem.

## Exercício

Duas pessoas usam diretórios diferentes para o mesmo módulo auxiliar. Como compartilhar o projeto sem exigir o caminho da sua máquina? Publique ou referencie uma versão acessível no `go.mod` e use um `go.work` local para o desenvolvimento. Se o repositório tiver um workspace compartilhado, mantenha os caminhos relativos consistentes.
