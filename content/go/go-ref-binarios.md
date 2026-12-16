A aplicação funciona no editor, mas a cópia usada para o teste de integração parece antiga. Antes de procurar um erro na lógica, podemos conferir os dados de compilação incluídos no próprio arquivo. Faça esta experiência com um programa seu.

## Leia o build atual

Em um módulo de estudo, salve o arquivo como `main.go` e execute `go run .`.

```go
package main

import (
    "debug/buildinfo"
    "fmt"
    "log"
    "os"
)

func main() {
    path, err := os.Executable()
    if err != nil { log.Fatal(err) }
    info, err := buildinfo.ReadFile(path)
    if err != nil { log.Fatal(err) }
    fmt.Println(info.GoVersion, info.Path)
    for _, dep := range info.Deps {
        fmt.Println(dep.Path, dep.Version)
    }
}
```

[debug/buildinfo](https://pkg.go.dev/debug/buildinfo@go1.27.4) recupera os metadados de um executável Go. `GoVersion` identifica a ferramenta e `Path` o comando principal. Em um programa que só usa a biblioteca padrão, a lista de dependências externas pode ficar vazia. Em projetos com substituições locais, confira o campo `Replace` de cada dependência.

Compare com `go build -o relatorio .` e `go version -m relatorio`. O segundo comando exibe também configurações incluídas no build. A disponibilidade dessas informações depende de como o programa foi produzido.

## Identifique o formato esperado

Ao desenvolver uma ferramenta de build, primeiro identifique a plataforma do artefato que sua própria aplicação criou.

- [debug/elf](https://pkg.go.dev/debug/elf@go1.27.4) lê arquivos ELF, comuns em Linux. `Open` oferece acesso aos cabeçalhos e às seções.
- [debug/macho](https://pkg.go.dev/debug/macho@go1.27.4) lê arquivos Mach-O. `OpenFat` atende arquivos que reúnem mais de uma arquitetura.
- [debug/pe](https://pkg.go.dev/debug/pe@go1.27.4) oferece leitura de arquivos PE e COFF associados ao ambiente Windows.
- [debug/plan9obj](https://pkg.go.dev/debug/plan9obj@go1.27.4) interpreta objetos no formato de Plan 9.

Esses leitores de baixo nível são apropriados para artefatos conhecidos do seu próprio build. Siga as restrições da documentação antes de considerar qualquer dado externo. Ao abrir um arquivo por nome, lembre-se de fechar o recurso.

## Relacione o programa ao código-fonte

[debug/dwarf](https://pkg.go.dev/debug/dwarf@go1.27.4) representa informações de depuração em DWARF. Um `Reader` percorre os registros de tipos, funções e outras declarações quando esses dados acompanham a compilação. [debug/gosym](https://pkg.go.dev/debug/gosym@go1.27.4) fornece tabelas de símbolos e linhas de Go. Para acompanhar o valor de variáveis durante a execução, retome a [aula de diagnóstico](go-ref-diagnostico.md).

## Exercício resolvido

Um programa usa `fmt`, `time` e `strings`, mas `len(info.Deps)` devolve zero. É um erro? Esses três packages acompanham a toolchain. A lista `Deps` representa módulos de dependência incluídos no programa. Compare agora com o executável do [servidor de QR Code](efetivo-servidor.md), que também usa um módulo externo.
