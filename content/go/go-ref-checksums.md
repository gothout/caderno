Depois de baixar uma aula, a aplicação compara o conteúdo com uma referência. Para detectar uma alteração, podemos calcular um **hash**, um resumo de tamanho definido. A confiança nesse resumo depende tanto do algoritmo quanto da origem do valor que usamos como referência.

## Compare leituras em partes

```go
package main

import (
    "crypto/sha256"
    "fmt"
    "hash/crc32"
    "io"
    "strings"
)

func main() {
    data := "Go\nHTML\n"
    h := sha256.New()
    if _, err := io.Copy(h, strings.NewReader(data)); err != nil {
        fmt.Println(err)
        return
    }
    fmt.Printf("%x\n", h.Sum(nil))
    fmt.Printf("%x\n", sha256.Sum256([]byte(data)))
    fmt.Printf("%08x\n", crc32.ChecksumIEEE([]byte(data)))
}
```

[hash](https://pkg.go.dev/hash@go1.27.4) define o contrato `Hash`, que aceita escritas e produz um resumo com `Sum`. O argumento de `Sum` é o slice ao qual o resultado será acrescentado. `Sum(nil)` devolve apenas o resumo. `Reset` prepara o objeto para começar de novo.

As primeiras linhas coincidem. [crypto/sha256](https://pkg.go.dev/crypto/sha256@go1.27.4) permite calcular o resumo em uma única chamada ou aos poucos, sem guardar todo o arquivo. [crypto/sha512](https://pkg.go.dev/crypto/sha512@go1.27.4) oferece SHA-512 e variantes da mesma família. [crypto/sha3](https://pkg.go.dev/crypto/sha3@go1.27.4) implementa SHA-3 e as funções SHAKE, capazes de produzir uma quantidade de bytes especificada pelo chamador.

## Escolha o contrato adequado

[hash/crc32](https://pkg.go.dev/hash/crc32@go1.27.4) e [hash/crc64](https://pkg.go.dev/hash/crc64@go1.27.4) produzem verificações de redundância cíclica. O formato de destino determina a tabela necessária. [hash/adler32](https://pkg.go.dev/hash/adler32@go1.27.4) oferece `Checksum` para formatos que especificam Adler-32. Esses checksums ajudam a detectar erros acidentais de transmissão.

[hash/fnv](https://pkg.go.dev/hash/fnv@go1.27.4) implementa variantes de FNV, como `New64a`. [hash/maphash](https://pkg.go.dev/hash/maphash@go1.27.4) produz valores voltados à distribuição de chaves em estruturas de dados. Use `MakeSeed` e `String` para obter resultados consistentes com a mesma seed dentro de uma execução. O resultado não serve como identificador persistente entre programas.

## Exercício resolvido

Mude `"Go\nHTML\n"` para `"Go\nHTML"`. Remover um único byte altera os resumos. Para verificar a integridade de um download, compare o hash criptográfico com uma referência obtida por um canal confiável. Se alguém puder substituir tanto o arquivo quanto a referência, a comparação sozinha perde a capacidade de demonstrar a procedência do conteúdo.
