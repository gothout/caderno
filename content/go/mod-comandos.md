Escolha o comando pelo que você espera mudar. Consultar dependências, atualizar um requisito e instalar uma ferramenta são ações diferentes. Para os exemplos abaixo, abra um módulo de estudo e confira `git status` antes de começar.

## Inspeção

```bash
go env GOMOD GOWORK GOMODCACHE
go list -m all
go list -m -u all
go list -m -versions golang.org/x/text
go mod graph
go mod why -m golang.org/x/text
```

`go list -m` consulta módulos. `-u` procura atualizações disponíveis e pode acessar a rede. `-versions` lista versões conhecidas do caminho indicado. `go mod graph` mostra relações de dependência, enquanto `go mod why` tenta explicar o caminho de imports que torna uma delas necessária.

## Criação e manutenção

- `go mod init exemplo.local/estudo` inicia um módulo na pasta atual.
- `go mod edit -json` apresenta os dados do arquivo em formato estruturado. Outras opções de `edit` alteram diretivas específicas.
- `go mod tidy -diff` mostra o que a limpeza mudaria em versões atuais de Go. `go mod tidy` aplica os ajustes, inclusive para dependências usadas em testes.
- `go mod download` obtém arquivos de dependências e `go mod verify` verifica o conteúdo já presente no cache.
- `go mod vendor` monta uma pasta `vendor` para compilar com cópias dos pacotes utilizados. O comando reconstrói essa pasta. Não guarde alterações manuais nela.

## Atualizações com go get

O comando `go get` ajusta as dependências do projeto atual. Escolha uma versão aprovada para o seu contexto e execute os testes depois.

```bash
go get golang.org/x/text@latest
go mod tidy
go test ./...
git diff -- go.mod go.sum
```

`@latest` consulta uma versão atual utilizável. `@patch` procura uma atualização dentro da mesma série, `@upgrade` pede atualização sem recuar desnecessariamente e `@none` solicita remover o requisito. Uma tag completa fixa a versão solicitada. Também são aceitos prefixos de versão, comparações, branches e commits. O comando resolve essas consultas para versões concretas.

## Ferramentas e executáveis

`go install caminho/do/comando@versao` instala um executável escolhido por versão sem incorporar suas dependências ao módulo aberto. Quando a equipe precisa da mesma ferramenta no projeto, Go 1.24 ou posterior permite registrá-la com `go get -tool` e chamá-la com `go tool`.

`go version -m ./meu-programa` mostra os dados de compilação registrados em um executável Go, quando disponíveis. Isso ajuda a investigar qual versão de uma dependência entrou em uma entrega.

## Build e vendoring

O **build** é o processo que compila o programa. `go build -mod=readonly ./...` impede que essa operação ajuste o `go.mod` para corrigir dependências ausentes. `-mod=vendor` usa a cópia em `vendor`. `-mod=mod` permite a resolução normal de módulos. O arquivo `vendor/modules.txt` registra a origem das cópias e precisa ser compatível com a configuração.

O comando `go clean -modcache` remove o cache de módulos compartilhado entre projetos. Evite usá-lo como primeiro diagnóstico. Uma nova compilação pode precisar baixar tudo novamente.

## Workspaces

`go work init` cria o arquivo de trabalho. `go work use` acrescenta pastas. `go work edit -json` permite inspecionar a configuração. `go work sync` pode ajustar requisitos dos módulos participantes.

## Exercício com solução

Você quer descobrir se há uma versão mais nova sem mudar o projeto. Comece por `go list -m -u all`. Se decidir testar a atualização, use `go get` com o caminho escolhido, compare o diff e rode os testes.
