Um aplicativo de estudos tem aulas que mudam durante o desenvolvimento e outras que devem acompanhar o programa quando ele for distribuído. Podemos definir a leitura com base no contrato `fs.FS` e escolher a origem só na hora de montar a aplicação.

## Faça um catálogo em memória

```go
package main

import (
    "fmt"
    "io/fs"
    "log"
    "testing/fstest"
)

func catalogo(base fs.FS) ([]string, error) {
    return fs.Glob(base, "aulas/*.md")
}

func main() {
    base := fstest.MapFS{
        "aulas/go.md":   {Data: []byte("Go")},
        "aulas/html.md": {Data: []byte("HTML")},
        "aulas/logo.png": {},
    }
    nomes, err := catalogo(base)
    if err != nil { log.Fatal(err) }
    fmt.Println(nomes)
}
```

[testing/fstest](https://pkg.go.dev/testing/fstest@go1.27.4) fornece um sistema de arquivos em memória. `MapFS` permite preparar dados sem gravar no computador. `TestFS` verifica comportamentos básicos de uma implementação própria. A função do exemplo usa [io/fs](https://pkg.go.dev/io/fs@go1.27.4) para procurar arquivos Markdown. O resultado inclui duas aulas. Para percorrer níveis de subpastas, consulte `fs.WalkDir` e trate o erro entregue ao callback.

## Escolha a origem real

O package [os](https://pkg.go.dev/os@go1.27.4) oferece `os.DirFS(".")` para usar a pasta de trabalho como base. Crie `aulas/go.md` e substitua o argumento de `catalogo` por essa origem. Para ler o conteúdo, use `fs.ReadFile(base, "aulas/go.md")`. Quando precisar confinar operações de arquivo a um diretório, conheça também [os.Root](https://pkg.go.dev/os@go1.27.4#Root). Um `DirFS` comum pode seguir links simbólicos para fora da árvore.

[embed](https://pkg.go.dev/embed@go1.27.4) permite incluir recursos durante o build. Importe `"embed"` e declare no nível do package a variável a seguir.

```go
//go:embed aulas/*.md
var aulas embed.FS
```

Passe `aulas` à mesma função. O padrão é relativo à pasta do package no momento da compilação e precisa encontrar arquivos. O conteúdo incorporado é somente para leitura. Para distribuir uma versão atualizada, reconstrua o programa.

## Dois tipos de caminho

[path](https://pkg.go.dev/path@go1.27.4) manipula nomes separados por barras, como os usados em `fs.FS`. [path/filepath](https://pkg.go.dev/path/filepath@go1.27.4) entende as convenções do sistema operacional local. Use `filepath.Join` para montar um nome no disco e `filepath.ToSlash` quando precisar converter separadores para uma representação com barras.

## Exercício resolvido

O que acontece se um arquivo de texto novo for criado depois da compilação? O catálogo baseado em `os.DirFS` enxerga o arquivo na próxima consulta, desde que ele corresponda ao padrão. O catálogo baseado em `embed.FS` continua com o estado incorporado no build anterior.
