Imagine um arquivo em que os primeiros quatro bytes guardam a quantidade de sessões. Quem escreve e quem lê precisam concordar com a largura do campo e com a ordem dos bytes. Se os dados também passarem por uma URL, a escolha de como representar esses bytes em texto passa a importar.

## Observe o número 258

```go
package main

import (
    "encoding/base64"
    "encoding/binary"
    "encoding/hex"
    "fmt"
)

func main() {
    var raw [4]byte
    binary.BigEndian.PutUint32(raw[:], 258)
    fmt.Println(hex.EncodeToString(raw[:]))
    text := base64.RawURLEncoding.EncodeToString(raw[:])
    fmt.Println(text)
    back, err := base64.RawURLEncoding.DecodeString(text)
    if err != nil || len(back) != 4 { return }
    fmt.Println(binary.BigEndian.Uint32(back))
}
```

[encoding/binary](https://pkg.go.dev/encoding/binary@go1.27.4) grava o número como `00 00 01 02` em big-endian, com o byte mais significativo primeiro. `LittleEndian` escreveria os mesmos bytes na ordem inversa. Métodos como `Uint32` esperam que o slice já tenha o tamanho suficiente. Valide o tamanho antes da chamada.

## Transforme bytes em um alfabeto permitido

[encoding/hex](https://pkg.go.dev/encoding/hex@go1.27.4) representa cada byte com dois dígitos hexadecimais. É conveniente para inspecionar conteúdo. [encoding/base64](https://pkg.go.dev/encoding/base64@go1.27.4) oferece alfabetos comum e apropriado para URLs. `RawURLEncoding` omite o preenchimento com `=`. Quem decodifica precisa usar a mesma convenção.

[encoding/base32](https://pkg.go.dev/encoding/base32@go1.27.4) trabalha com um alfabeto de 32 símbolos. `StdEncoding` atende ao formato padrão e `WithPadding` permite ajustar o preenchimento. [encoding/ascii85](https://pkg.go.dev/encoding/ascii85@go1.27.4) aparece em formatos que exigem ASCII85. `NewEncoder` escreve em um `io.Writer` e precisa de `Close` para finalizar o último grupo.

## Estrutura e apresentação

[encoding/asn1](https://pkg.go.dev/encoding/asn1@go1.27.4) implementa operações para dados ASN.1 codificados em DER. `Unmarshal` devolve também os bytes restantes, úteis para detectar dados extras após a estrutura esperada. [encoding/pem](https://pkg.go.dev/encoding/pem@go1.27.4) permite armazenar blocos binários entre marcadores textuais de início e fim. `pem.Decode` devolve um bloco com tipo e bytes, além do restante da entrada. Encontrar um bloco é apenas a leitura do formato. O conteúdo ainda precisa ser interpretado e validado.

## Exercício resolvido

Após escrever 258 em big-endian, troque somente a leitura por `binary.LittleEndian.Uint32(back)`. O resultado passa a ser 33619968. A mudança vem da interpretação dos pesos de cada byte. A conversão para Base64 e de volta preservou os dados originais.
