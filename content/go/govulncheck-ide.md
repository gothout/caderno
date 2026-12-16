Quando o editor sublinha uma versão no `go.mod`, vale descobrir o alcance daquele aviso antes de mudar dependências. Vamos usar o mesmo programa de [leitura de idiomas](govulncheck.md) e acompanhar a análise pelo VS Code. Quem já fez o exercício no terminal pode abrir diretamente a pasta `vuln-tutorial`.

## Prepare o editor

Use uma versão recente do Go, o [VS Code](https://code.visualstudio.com/) e a [extensão Go](https://marketplace.visualstudio.com/items?itemName=golang.go). Abra a pasta que contém o `go.mod`. O **gopls** é o serviço de linguagem que examina o projeto e fornece informações ao editor. Aceite a instalação ou atualização do gopls pela extensão oficial se ela ainda estiver pendente.

Se você começou por aqui, crie uma pasta vazia, execute `go mod init module1`, salve este programa em `main.go` e rode `go mod tidy`.

```go
// This program takes language tags as command-line
// arguments and parses them.

package main

import (
  "fmt"
  "os"

  "golang.org/x/text/language"
)

func main() {
  for _, arg := range os.Args[1:] {
    tag, err := language.Parse(arg)
    if err != nil {
      fmt.Printf("%s: error: %v\n", arg, err)
    } else if tag == language.Und {
      fmt.Printf("%s: undefined\n", arg)
    } else {
      fmt.Printf("%s: tag %s\n", arg, tag)
    }
  }
}
```

As configurações publicadas no [guia de integração](https://go.dev/doc/security/vuln/editor) habilitam o diagnóstico por imports e uma ação acima do arquivo `go.mod`. Para experimentar somente neste projeto, abra as configurações JSON do workspace e integre as chaves abaixo às existentes. Se já existir uma seção `gopls`, inclua as opções nela.

```json
{
  "go.diagnostic.vulncheck": "Imports",
  "gopls": {
    "ui.codelenses": {
      "run_govulncheck": true
    }
  }
}
```

## Primeira leitura pelos imports

Abra a Command Palette com `Ctrl+Shift+P` no Linux e no Windows ou `Cmd+Shift+P` no macOS. O comando `Go: Toggle Vulncheck` alterna a análise por imports no workspace. Se você já a ativou nas configurações, observe o estado antes de alternar.

Essa primeira leitura cruza os packages importados com informações sobre versões afetadas. Uma dependência pode entrar no programa porque outra biblioteca a utiliza. É o que chamamos de dependência indireta. Abra `go.mod` e passe o ponteiro sobre a versão destacada para ler o diagnóstico. Com versões recentes, é normal não haver nenhum destaque.

## Segunda leitura pelas chamadas

Um **CodeLens** é uma ação que aparece junto ao código. No topo de `go.mod`, use `Run govulncheck` para pedir uma análise mais detalhada. Se houver uma versão marcada, outra opção é abrir a lâmpada de `Quick Fix` sobre o aviso e selecionar a ação de verificação. O nome da ação pode variar de acordo com a versão da extensão.

Procure no resultado a versão usada, a versão corrigida e o caminho de chamadas. No exemplo histórico, o código do programa chegava a `language.Parse`. Para entender a diferença entre uma dependência listada e uma função usada, abra `main.go` e localize a própria chamada dentro do `for`.

## Aplique uma correção com controle

Quando o editor oferecer `Upgrade`, leia a versão de destino. Confira as mudanças produzidas em `go.mod` e `go.sum`. No terminal integrado, valide a aplicação com os mesmos argumentos de antes.

```bash
go test ./...
go run . pt-BR en-US und
govulncheck ./...
```

A última linha pressupõe que você instalou a ferramenta pela [aula do terminal](govulncheck.md). A análise do editor tem limitações de cobertura, inclusive em relação à biblioteca padrão e à toolchain. Mantenha também a conferência pelo terminal.

## Exercício resolvido

Você atualizou uma versão, mas o editor ainda mostra o alerta antigo. Qual versão está realmente em uso? Salve os arquivos, confira a pasta aberta e rode estes comandos.

```bash
go env GOWORK
go list -m golang.org/x/text
go list -m -json golang.org/x/text
```

Um workspace ativo ou uma diretiva `replace` pode mudar a biblioteca selecionada. Verifique se há uma substituição no campo `Replace` do JSON. Se a resolução estiver correta, use a ação `Reset go.mod diagnostics` quando disponível e repita a análise. Um diagnóstico guardado pelo editor pode refletir a situação anterior à atualização.
