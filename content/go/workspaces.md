Imagine ter um aplicativo e uma biblioteca em pastas diferentes. Você muda uma função da biblioteca e quer experimentar a novidade no aplicativo antes de publicar uma versão. Um **workspace** permite ao comando `go` usar os dois módulos locais em conjunto.

## Primeiro, a versão publicada

Abra um terminal em uma pasta nova, fora de outros módulos. Vamos criar o aplicativo `hello`. Ele vai usar o package `reverse`, que reúne funções para inverter a ordem de elementos.

```bash
mkdir workspace
cd workspace
mkdir hello
cd hello
go mod init example.com/hello
go get golang.org/x/example/hello/reverse
```

Salve em `hello/main.go`, ou seja, no diretório em que você está agora.

```go
package main

import (
    "fmt"

    "golang.org/x/example/hello/reverse"
)

func main() {
    fmt.Println(reverse.String("Hello"))
}
```

Execute `go run .`. A palavra `Hello` aparece de trás para a frente, como `olleH`. Abra `go.mod` e procure `golang.org/x/example/hello`. Esse é o módulo da biblioteca. O nome do package aparece no final do caminho usado no `import`.

## Crie o arquivo go.work

Volte um nível e registre o módulo do aplicativo.

```bash
cd ..
go work init ./hello
go env GOWORK
go run ./hello
```

O primeiro comando do Go cria `workspace/go.work` com a versão do Go e uma diretiva `use ./hello`. O segundo mostra o caminho do arquivo ativo. O terceiro executa o aplicativo de dentro da pasta que reúne os módulos. A saída ainda é `olleH`.

Baixe uma cópia do repositório de exemplos com o Git e acrescente o módulo da biblioteca ao mesmo workspace.

```bash
git clone https://go.googlesource.com/example
go work use ./example/hello
go list -m
```

Agora há duas entradas `use`. Os dois diretórios terminam em `hello`, mas os caminhos declarados nas linhas `module` de seus arquivos `go.mod` são diferentes. É assim que o Go sabe qual deles contém a dependência do aplicativo.

## Acrescente a função Int

Crie `example/hello/reverse/int.go` dentro da biblioteca baixada.

```go
package reverse

import "strconv"

// Int returns the decimal reversal of the integer i.
func Int(i int) int {
    i, _ = strconv.Atoi(String(strconv.Itoa(i)))
    return i
}
```

Acompanhe o argumento `24601`. A função `strconv.Itoa` produz o texto `"24601"`. A função `String` do mesmo package inverte os caracteres e devolve `"10642"`. Por fim, `strconv.Atoi` tenta obter o número inteiro correspondente.

Substitua o conteúdo do aplicativo em `hello/main.go` pelo segundo exemplo.

```go
package main

import (
    "fmt"

    "golang.org/x/example/hello/reverse"
)

func main() {
    fmt.Println(reverse.String("Hello"), reverse.Int(24601))
}
```

Na pasta `workspace`, rode `go run ./hello`. Agora o terminal mostra `olleH 10642`. Para testar os módulos juntos, execute `go test ./hello/... ./example/hello/...`.

## Por que isso pode falhar em outra máquina?

O aplicativo continua declarando no `go.mod` uma versão publicada que pode não ter `Int`. No Bash, experimente uma execução isolada a partir da pasta do aplicativo.

```bash
cd hello
GOWORK=off go run .
```

Se o compilador informar `undefined: reverse.Int`, você acaba de provar que o workspace estava fornecendo a implementação local. O prefixo `GOWORK=off` vale somente para esse comando no Bash. Em um projeto seu, publique a biblioteca quando estiver pronta e atualize o aplicativo com `go get` indicando a versão que contém a mudança. Teste cada módulo fora do workspace antes de publicar.

## Exercício resolvido

O que acontece com `120` e com `-12`? No primeiro caso, `"021"` se torna `21`. No segundo, `"21-"` é inválido. O exemplo descarta o erro de conversão com `_` e perde essa informação. Uma forma de deixar a limitação explícita é devolver o erro.

```go
func IntChecked(i int) (int, error) {
    return strconv.Atoi(String(strconv.Itoa(i)))
}
```

Adicione a função ao lado de `Int`. Dentro de `main`, use `fmt.Println(reverse.IntChecked(-12))` e compare com `fmt.Println(reverse.IntChecked(120))`. O segundo resultado de cada chamada informa se a conversão foi bem-sucedida.
