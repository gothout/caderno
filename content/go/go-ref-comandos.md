Vamos preparar uma rotina curta para descobrir o que um projeto contém, revisar o código e construir uma versão local. O executável `go` coordena um conjunto de ferramentas. A maioria dos comandos recebe nomes de packages e descobre quais arquivos e dependências precisam ser processados.

## Descubra o alvo antes de agir

Em qualquer módulo de estudo, execute a sequência a seguir. O ponto significa o package da pasta atual. O padrão `./...` inclui também os subdiretórios elegíveis do módulo. Um módulo aninhado com seu próprio `go.mod` pode ficar fora desse conjunto.

```bash
go help packages
go list ./...
go list -deps .
go list -m all
go env GOMOD GOWORK GOCACHE GOMODCACHE
```

A lista de dependências de um package inclui itens da biblioteca padrão. A lista de módulos descreve as versões selecionadas. Por isso, as duas listas podem ter tamanhos bem diferentes. `GOCACHE` aponta para resultados de compilação reutilizáveis e `GOMODCACHE` para módulos baixados.

## Leia as diferenças antes de salvar mudanças

```bash
gofmt -d .
go vet ./...
go fix -diff ./...
go test -count=1 ./...
```

`gofmt -d` mostra diferenças de formatação por arquivo. `go fmt ./...` aplica a formatação no conjunto de packages. `go vet` procura construções suspeitas, como uma chamada `fmt.Printf("%d", "Go")` que espera um número e recebe uma string. Ele não precisa executar essa linha para detectar a incompatibilidade.

No Go 1.27, `go fix -diff` mostra as mudanças propostas pelos analisadores e pode retornar um código de saída diferente de zero quando houver sugestões. Revise a diferença antes de aplicar `go fix ./...`. `go test -count=1` pede uma execução nova dos testes. Para conferir o resultado habitual com cache, omita `-count=1`.

## Do código ao programa

No diretório de um package `main`, `go run .` atende ao ciclo rápido de execução. `go build -o leitura .` grava um executável com nome escolhido. `go install .` instala o comando na pasta de executáveis configurada. Já `go get` altera as dependências do módulo. Para instalar uma ferramenta externa em uma versão específica, use `go install caminho/do/comando@versão` com o caminho e a versão reais.

Os subcomandos `go mod` e `go work` cuidam dos módulos e workspaces. `go clean` remove artefatos conforme as opções fornecidas. Confira `go help clean` antes de limpar caches compartilhados. Um erro de import costuma merecer primeiro uma consulta com `go list`. A [referência do comando go](https://pkg.go.dev/cmd/go@go1.27.4) explica as opções disponíveis.

## Quando chamar go tool diretamente

`go tool vet help` lista os analisadores. `go tool compile -help` apresenta o compilador. `go tool link -help` descreve a etapa que reúne o programa final. A lista de ferramentas instaladas pode variar entre distribuições. Alguns projetos também declaram ferramentas no próprio `go.mod`.

`go generate` executa instruções `//go:generate` dos arquivos de origem. Elas podem chamar programas externos. Em código seu ou de procedência conhecida, use primeiro `go generate -n ./...` para visualizar os comandos. Uma compilação comum não executa automaticamente essa etapa.

## Exercício resolvido

Como descobrir por que um arquivo ficou de fora do build sem apagar caches? Na pasta dele, rode `go list -json .` e examine `GoFiles`, `TestGoFiles` e `IgnoredGoFiles`. Um arquivo `calculo_test.go` participa de testes. Um arquivo terminado em `_linux.go` depende do sistema selecionado. Já um arquivo com outra condição de build pode exigir uma tag específica.
