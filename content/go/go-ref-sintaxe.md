O texto `func` pode aparecer em comentários, strings e tipos de função. Se o objetivo é listar declarações, faz sentido usar a própria gramática de Go. Vamos construir uma versão pequena de uma ferramenta de documentação.

## Encontre as declarações reais

```go
package main

import (
    "fmt"
    "go/ast"
    "go/parser"
    "go/token"
    "log"
)

func main() {
    const codigo = `package leitura
// func Ignorar() é parte do comentário.
func Total(a, b int) int { return a + b }
func detalhe() string { return "func Outro()" }
`
    posicoes := token.NewFileSet()
    arquivo, err := parser.ParseFile(posicoes, "leitura.go", codigo, parser.SkipObjectResolution)
    if err != nil { log.Fatal(err) }

    for no := range ast.Preorder(arquivo) {
        fn, ok := no.(*ast.FuncDecl)
        if ok && fn.Name.IsExported() {
            fmt.Println(fn.Name.Name, posicoes.Position(fn.Pos()).Line)
        }
    }
}
```

A saída é `Total 3`. A posição vem do arquivo de exemplo dentro da string. A função `detalhe` é uma declaração legítima, mas o filtro seleciona apenas nomes exportados. Os nomes Ignorar e Outro aparecem somente como texto.

## Acompanhe as etapas da leitura

[go/token](https://pkg.go.dev/go/token@go1.27.4) identifica os tipos de token da linguagem e converte posições internas em arquivo, linha e coluna. [go/scanner](https://pkg.go.dev/go/scanner@go1.27.4) fornece a análise léxica, que identifica unidades como nomes, números e operadores. [go/parser](https://pkg.go.dev/go/parser@go1.27.4) interpreta a sequência de acordo com a sintaxe e devolve uma **abstract syntax tree**, ou AST, a árvore que representa a organização do código.

Em [go/ast](https://pkg.go.dev/go/ast@go1.27.4), `FuncDecl` representa uma declaração de função ou método. O campo `Recv` permite identificar métodos. `FuncLit` representa uma função escrita como expressão. `ast.Preorder` percorre os nós da árvore. Para decidir se vale a pena descer em cada subárvore, examine `ast.Inspect`.

## Volte ao texto

[go/printer](https://pkg.go.dev/go/printer@go1.27.4) escreve uma árvore com `Fprint`. [go/format](https://pkg.go.dev/go/format@go1.27.4) oferece `Node` para formatar um nó e `Source` para formatar código completo em bytes seguindo a convenção de `gofmt`. Para manter comentários durante uma transformação, leia o arquivo com `parser.ParseComments` e preserve as associações de posição.

## Exercício resolvido

Remova `&& fn.Name.IsExported()`. O resultado agora inclui `detalhe 4`. Se você quiser listar apenas métodos exportados, acrescente `&& fn.Recv != nil` e inclua um tipo com um método no texto de origem. O parser consegue ler um arquivo sintaticamente correto mesmo que uma chamada ali dentro tenha argumentos de tipos incompatíveis. A próxima etapa da análise se ocupa dos tipos.
