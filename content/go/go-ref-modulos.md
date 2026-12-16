Um package de relatórios tinha a função `Total([]int) int`. A equipe agora precisa representar dados inválidos e quer devolver também um erro. A mudança faz os programas antigos deixarem de compilar. Como disponibilizar a novidade e dar tempo para cada pessoa migrar?

## Organize o projeto para quem importa

O [guia de organização](https://go.dev/doc/modules/layout) separa bibliotecas, comandos e serviços. Um programa pequeno pode começar com `go.mod` e `main.go` na mesma pasta. Se o repositório fornecer vários executáveis, é comum separar `cmd/relatorio` e `cmd/importar`. Coloque implementações compartilhadas com uso restrito em `internal`. Um package sob `internal` só pode ser importado a partir da árvore permitida pelo diretório pai.

O [guia de gestão do código-fonte](https://go.dev/doc/modules/managing-source) explica a ligação entre o caminho do módulo, o repositório e as tags. Se `go.mod` fica na raiz de `example.com/relatorio`, uma tag como `v1.3.0` identifica a versão. Para um módulo na subpasta `dados` de um repositório maior, a tag normalmente inclui o prefixo `dados/`.

## Escolha a mudança mais simples para quem usa

Segundo a convenção de [versões de módulos](https://go.dev/doc/modules/version-numbers), uma correção compatível pode ir de `v1.3.0` a `v1.3.1`. Uma função adicional compatível pode entrar em `v1.4.0`. Para o nosso relatório, oferecer `TotalValidado` ao lado da função antiga talvez resolva o problema sem exigir uma migração.

Uma mudança incompatível em uma versão estável pede o planejamento de uma [nova major version](https://go.dev/doc/modules/major-version). Para a maioria dos módulos Go, a partir da versão dois o caminho passa a incluir o sufixo correspondente.

```text
module example.com/relatorio/v2

go 1.27.0
```

Atualize também os imports internos do próprio módulo. Um consumidor pode manter duas versões durante a transição. Os caminhos abaixo são ilustrativos.

```go
import (
    antigo "example.com/relatorio"
    atual "example.com/relatorio/v2"
)
```

## Confira antes de criar uma tag

Siga o [fluxo de lançamento](https://go.dev/doc/modules/release-workflow) e o [guia de publicação](publicar.md). Faça a revisão em uma cópia de desenvolvimento e valide o conjunto de dependências fora de substituições locais.

```bash
go mod tidy -diff
go list -m all
go mod verify
GOWORK=off go test ./...
```

O [guia de dependências](https://go.dev/doc/modules/managing-dependencies) detalha como consultar e alterar requisitos. A [referência de go.mod](https://go.dev/doc/modules/gomod-ref) explica o efeito de cada diretiva. Após publicar, preserve a versão existente. Se surgir uma falha, publique uma correção e avalie se a versão problemática deve ser marcada com `retract`.

## Exercício resolvido

Se mudar apenas o tipo de retorno de `Total`, ainda é possível oferecer as duas assinaturas sob o mesmo nome no mesmo package? Go não distingue funções por sobrecarga de assinatura. Use um nome novo na série atual ou um caminho de importação novo na versão principal seguinte. Teste a migração também com uma aplicação pequena que importe a biblioteca como um usuário externo.
