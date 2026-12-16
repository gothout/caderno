Um aviso de segurança cita uma biblioteca que aparece no seu `go.mod`. Como descobrir se o programa de estudos chama a função mencionada no aviso? O `govulncheck` consulta a base de vulnerabilidades conhecidas do Go e analisa as dependências usadas pelo projeto. Vamos praticar a leitura do relatório em um pequeno aplicativo local.

## O que o programa faz

Uma **language tag** é um identificador de idioma que pode incluir informações como a região. `pt-BR` identifica o português do Brasil. O exemplo do Go percorre os argumentos passados no terminal e usa `language.Parse` para interpretar cada um deles.

Crie uma pasta `vuln-tutorial`, entre nela e execute `go mod init vuln.tutorial`. Salve o código em `main.go`.

```go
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

O primeiro item de `os.Args` corresponde ao programa. O slice `os.Args[1:]` começa no primeiro argumento que você forneceu. Uma chamada bem-sucedida devolve a tag, que pode ser `language.Und` quando o idioma fica indefinido.

```bash
go mod tidy
go run . pt-BR en-US und
go list -m golang.org/x/text
```

Confira qual versão de `golang.org/x/text` o Go selecionou. A versão que aparece no tutorial histórico pode ser bem diferente da sua. Mantenha as dependências atualizadas durante a prática.

## Verifique o projeto

Instale a ferramenta e execute-a na raiz do seu módulo. O padrão `./...` inclui também os packages nos subdiretórios desse módulo.

```bash
go install golang.org/x/vuln/cmd/govulncheck@latest
govulncheck ./...
```

Se o terminal não encontrar o executável, rode `go env GOBIN`. Se o valor estiver vazio, procure em `bin` dentro da primeira pasta indicada por `go env GOPATH`. Confira se essa pasta de executáveis faz parte do `PATH` do terminal.

O relatório depende do código salvo, das versões, da plataforma escolhida para o build e da base consultada. Um resultado sem alertas é possível mesmo quando as capturas do guia oficial mostram um problema.

## Leia um relatório histórico

A aula original analisou a versão `v0.3.5` da biblioteca. O aviso [GO-2021-0113](https://pkg.go.dev/vuln/GO-2021-0113) dizia respeito à função de leitura de tags usada no exemplo. Veja como interpretar os campos do relatório.

- **Found in** informa a versão em uso que aparece no aviso.
- **Fixed in** aponta uma versão que contém a correção daquele problema. Para esse aviso, era `v0.3.7`.
- **Call stacks** mostram sequências de chamadas que podem alcançar o trecho afetado. Nesse programa, `main` chama `language.Parse` diretamente.

O mesmo relatório mencionava um segundo aviso associado a outra função do package. O programa não chamava essa outra função. O exercício histórico avançou até `v0.3.8`, que incluía as duas correções disponíveis na época. Esses números servem para interpretar o relatório antigo. Para um projeto atual, consulte o aviso e as versões disponíveis hoje.

## Atualize e confira o comportamento

Em uma cópia de estudos com suas alterações salvas, consulte as atualizações e confira as notas de versão. Para este exemplo, atualize a dependência e rode novamente o programa e a verificação.

```bash
go list -m -u golang.org/x/text
go get golang.org/x/text@latest
go mod tidy
go test ./...
go run . pt-BR en-US und
govulncheck ./...
```

Compare `go.mod` e `go.sum` antes e depois. Se o relatório apontar a própria biblioteca padrão do Go, confira a versão da toolchain usada no build e atualize o Go para uma versão corrigida. Um binário já distribuído precisa de uma nova compilação para incluir a mudança.

## Exercício resolvido

O terminal mostrou `[no test files]` em `go test`. Isso confirma que o resultado da leitura de `pt-BR` continua correto? Esse aviso só informa que o package não tem arquivos de teste. Para registrar o comportamento esperado, crie `main_test.go`.

```go
package main

import (
    "testing"
    "golang.org/x/text/language"
)

func TestPortugueseTag(t *testing.T) {
    tag, err := language.Parse("pt-BR")
    if err != nil || tag.String() != "pt-BR" {
        t.Fatalf("tag = %v, erro = %v", tag, err)
    }
}
```

Rode `go test ./...` mais uma vez. O teste confere o comportamento que interessa ao aplicativo. A análise de dependências procura problemas já registrados na [base oficial](https://pkg.go.dev/vuln/). Cada verificação responde a uma pergunta diferente, e nenhuma delas garante ausência de falhas.
