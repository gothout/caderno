Escrever `morestrings.ReverseRunes` é simples quando o editor sugere o nome certo. Se a sugestão desaparecer, reescrever a função raramente resolve. Vamos conferir o que o editor consegue enxergar no projeto criado em [How to Write Go Code](code.md).

## Entenda a conversa com o editor

O [gopls](https://go.dev/gopls/) é o **language server** do Go. Esse serviço analisa o projeto e responde ao editor usando o Language Server Protocol, ou LSP. Ele calcula sugestões de nomes, localiza declarações, aponta erros, organiza imports e ajuda a renomear símbolos. A extensão do editor cuida de mostrar essas informações.

No VS Code, a extensão oficial Go oferece integração com o gopls. Em editores com cliente LSP, consulte as instruções de configuração para o seu editor. Se precisar instalar o executável manualmente, o comando oficial é `go install golang.org/x/tools/gopls@latest`. Confira `gopls version` no mesmo ambiente que abre o projeto. Algumas IDEs usam um analisador próprio.

## Abra a pasta certa

Abra a pasta `exemplo-texto` que contém `go.mod`, `hello.go` e o subdiretório `morestrings`. Se estiver trabalhando em vários módulos, confira também o [workspace](workspaces.md). No terminal integrado, rode estes comandos.

```bash
go version
go env GOMOD GOWORK GOOS GOARCH
go list -f '{{.ImportPath}} → {{.Dir}}' ./...
go test ./...
```

A primeira linha informa a versão da ferramenta. A segunda indica os arquivos de configuração e o sistema de destino. A terceira associa cada caminho de importação à pasta correspondente. O teste serve como verificação independente do editor. Se `example/user/hello/morestrings` estiver ausente, compare a linha `module` com a pasta que contém `reverse.go`.

## Um refactor acompanhado

Um **refactor** muda a estrutura do código mantendo o comportamento esperado. No arquivo `hello.go`, use a ação de ir para a definição sobre `ReverseRunes`. O editor deve abrir `morestrings/reverse.go`. Busque as referências desse símbolo e encontre a chamada no teste.

No projeto local, experimente renomear `ReverseRunes` para `ReverseCodePoints` pela ação de renomear símbolo. Examine a prévia. A declaração e as chamadas precisam mudar juntas. Revise também o comentário da função. Salve os arquivos e confira `go test ./...`. Renomear uma função exportada de uma biblioteca publicada afeta outros programas que o editor pode não conseguir localizar.

## Quando o terminal e o editor discordam

Um arquivo salvo como `notas_windows.go` só participa de builds compatíveis com Windows. Uma build tag, isto é, uma condição no comentário inicial do arquivo, também pode selecionar uma parte do projeto. Use `go list -f '{{.GoFiles}} {{.IgnoredGoFiles}}' .` na pasta em questão. Outra causa comum é o editor usar uma versão do Go diferente daquela que o terminal encontra.

## Exercício resolvido

Mude apenas a grafia de uma chamada para `morestrings.reverseRunes`. Mesmo que exista uma função com esse nome, a inicial minúscula torna o nome inacessível a partir de outro package. A solução é usar o nome exportado que consta na declaração. Restaure a grafia original do exercício para prosseguir com o material anterior.
