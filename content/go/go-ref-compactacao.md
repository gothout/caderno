Ao exportar duas aulas, você precisa conservar os nomes e também reduzir o volume transferido. Um **archive** reúne entradas nomeadas e seus metadados. A compressão transforma um fluxo de bytes em outro, em geral menor para dados repetitivos. Os formatos combinam essas operações de maneiras diferentes.

## Gere um ZIP sem gravar no disco

```go
package main

import (
    "archive/zip"
    "bytes"
    "fmt"
    "log"
)

func main() {
    var data bytes.Buffer
    w := zip.NewWriter(&data)
    for _, name := range []string{"go.md", "html.md"} {
        f, err := w.Create(name)
        if err != nil { log.Fatal(err) }
        if _, err := fmt.Fprintln(f, "Resumo de", name); err != nil {
            log.Fatal(err)
        }
    }
    if err := w.Close(); err != nil { log.Fatal(err) }
    r, err := zip.NewReader(bytes.NewReader(data.Bytes()), int64(data.Len()))
    if err != nil { log.Fatal(err) }
    for _, f := range r.File {
        fmt.Println(f.Name, f.UncompressedSize64)
    }
}
```

[archive/zip](https://pkg.go.dev/archive/zip@go1.27.4) grava um índice ao terminar. Por isso fechamos o writer antes de abrir o reader. `zip.NewReader` usa uma origem com acesso por posição e o tamanho total. Para abrir um ZIP existente no disco, `zip.OpenReader` reúne abertura e leitura. Feche o objeto quando terminar.

## Leia em ordem ou por entrada

[archive/tar](https://pkg.go.dev/archive/tar@go1.27.4) trabalha em sequência. `Reader.Next` entrega o cabeçalho da próxima entrada. Os bytes dessa entrada ficam disponíveis no próprio Reader. Um arquivo `.tar.gz` combina as duas etapas. Abra primeiro [compress/gzip](https://pkg.go.dev/compress/gzip@go1.27.4) com `gzip.NewReader` e passe esse leitor descompactado a `tar.NewReader`.

Ao processar arquivos recebidos de terceiros, valide os nomes antes de criar destinos, imponha limites ao volume descompactado e ao número de entradas e trate links de forma explícita. Para apenas listar nomes, não é necessário extrair o conteúdo.

## Identifique o formato do fluxo

- [compress/flate](https://pkg.go.dev/compress/flate@go1.27.4) lê e escreve DEFLATE em forma direta.
- [compress/zlib](https://pkg.go.dev/compress/zlib@go1.27.4) combina DEFLATE com a estrutura do formato zlib.
- [compress/bzip2](https://pkg.go.dev/compress/bzip2@go1.27.4) oferece a leitura de bzip2 na biblioteca padrão.
- [compress/lzw](https://pkg.go.dev/compress/lzw@go1.27.4) atende a formatos que usam LZW. O leitor precisa conhecer a ordem dos bits e o tamanho inicial dos símbolos.

## Exercício resolvido

Compare `data.Len()` com a soma dos tamanhos descompactados no exemplo. O ZIP pode ser maior. Dois textos minúsculos economizam poucos bytes com a compressão, enquanto o formato ainda precisa guardar nomes, cabeçalhos e índice. Repita com um parágrafo longo e repetido para observar a diferença.
