A expressão `1 + "2"` tem a forma de uma soma. A sintaxe é reconhecível, mas os valores não admitem essa operação em conjunto. Vamos separar a leitura da árvore da verificação de tipos e pedir ao programa que calcule uma constante sem executar a função que a utiliza.

## Analise uma declaração

```go
package main

import (
    "fmt"
    "go/ast"
    "go/parser"
    "go/token"
    "go/types"
    "log"
)

func main() {
    fs := token.NewFileSet()
    file, err := parser.ParseFile(fs, "aula.go",
        "package aula\nconst Minutos = 3 * 25", parser.SkipObjectResolution)
    if err != nil { log.Fatal(err) }
    var config types.Config
    pkg, err := config.Check("example/aula", fs, []*ast.File{file}, nil)
    if err != nil { log.Fatal(err) }
    c := pkg.Scope().Lookup("Minutos").(*types.Const)
    fmt.Println(c.Name(), c.Val().ExactString())
}
```

[go/types](https://pkg.go.dev/go/types@go1.27.4) verifica as declarações e produz objetos associados a um escopo. Conhecemos a declaração do exemplo, por isso fazemos uma type assertion direta para `*types.Const`. Para código arbitrário, confira se o símbolo existe e se a asserção foi bem-sucedida. O resultado aparece como `Minutos 75`.

O método `Val` devolve um valor de [go/constant](https://pkg.go.dev/go/constant@go1.27.4). Esse package trabalha com constantes da linguagem antes da conversão para uma largura de máquina. Por exemplo, `Int64Val` informa também se o valor pode ser representado exatamente como `int64`.

## Considere o ambiente do projeto

Se a origem importar outros packages, o verificador precisa de um `Importer`. [go/importer](https://pkg.go.dev/go/importer@go1.27.4) oferece `ForCompiler` para ler informações de tipos. Para ferramentas que precisam entender o grafo real de um projeto com módulos, estude também o package externo [go/packages](https://pkg.go.dev/golang.org/x/tools/go/packages).

[go/build](https://pkg.go.dev/go/build@go1.27.4) descreve um ambiente de compilação por meio de `Context`. O método `MatchFile` ajuda a determinar se um arquivo participa do build naquele contexto. [go/build/constraint](https://pkg.go.dev/go/build/constraint@go1.27.4) interpreta condições como `//go:build linux && arm64` com `Parse`. [go/version](https://pkg.go.dev/go/version@go1.27.4) compara versões da ferramenta. `version.Compare("go1.9", "go1.10")` devolve um valor negativo sem cometer o erro de comparar apenas os caracteres.

## Produza documentação legível

[go/doc](https://pkg.go.dev/go/doc@go1.27.4) reúne os comentários e as declarações de arquivos já analisados. `NewFromFiles` monta a visão de um package e `Examples` reconhece os exemplos dos testes. [go/doc/comment](https://pkg.go.dev/go/doc/comment@go1.27.4) interpreta as seções, listas e links do comentário. `Parser.Parse` espera o texto sem os marcadores de comentário.

## Exercício resolvido

Troque `3 * 25` por `3 + "25"` na origem analisada, escapando as aspas dentro da string Go. O parser aceita o arquivo, mas `Check` devolve um erro de tipos incompatíveis. Para observar a resolução de nomes, use `3 * valor` sem declarar `valor`. O erro muda porque agora o verificador precisa localizar uma declaração ausente.
