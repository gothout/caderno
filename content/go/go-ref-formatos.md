A planilha tem duas colunas, título e duração. O primeiro título é `Go, do início`. Separar a linha com `strings.Split` criaria uma coluna extra. O formato CSV tem regras próprias para aspas, vírgulas e quebras de linha. Vamos delegar essa parte ao leitor de CSV e converter os valores para uma struct.

## Um registro por vez

```go
package main

import (
    "encoding/csv"
    "encoding/json/v2"
    "fmt"
    "io"
    "log"
    "strconv"
    "strings"
)

type Aula struct {
    Titulo string `json:"titulo"`
    Minutos int   `json:"minutos"`
}

func main() {
    csvText := "\"Go, do início\",25\nHTML,15\n"
    r := csv.NewReader(strings.NewReader(csvText))
    r.FieldsPerRecord = 2
    var aulas []Aula
    for {
        row, err := r.Read()
        if err == io.EOF { break }
        if err != nil { log.Fatal(err) }
        n, err := strconv.Atoi(row[1])
        if err != nil { log.Fatal(err) }
        aulas = append(aulas, Aula{row[0], n})
    }
    data, err := json.Marshal(aulas)
    if err != nil { log.Fatal(err) }
    fmt.Println(string(data))
}
```

[encoding/csv](https://pkg.go.dev/encoding/csv@go1.27.4) preserva a vírgula dentro do primeiro campo. `FieldsPerRecord` verifica o número de colunas. Se a sua planilha usar ponto e vírgula, defina `r.Comma = ';'` antes de chamar `Read`. Para escrever um CSV, finalize `Writer` com `Flush` e consulte `Error`.

## Três níveis de trabalho com JSON

[encoding/json](https://pkg.go.dev/encoding/json@go1.27.4) mantém a API tradicional, inclusive `NewDecoder` e `NewEncoder`. [encoding/json/v2](https://pkg.go.dev/encoding/json/v2@go1.27.4) separa as operações sobre bytes e streams, como `Marshal` e `MarshalWrite`. As regras de comportamento mudam em alguns casos, explicados na [migração para v2](go-ref-json-migracao.md).

[encoding/json/jsontext](https://pkg.go.dev/encoding/json/jsontext@go1.27.4) lida com a sintaxe. Um `Decoder` pode ler um token por vez com `ReadToken` ou um valor inteiro com `ReadValue`. Isso permite examinar a estrutura antes de decidir o tipo Go que representará o conteúdo.

## Outras trocas de dados

[encoding/xml](https://pkg.go.dev/encoding/xml@go1.27.4) lê documentos XML. Uma tag como `` `xml:"id,attr"` `` indica um atributo. Com `Decoder.Token` você pode consumir documentos grandes por partes. [encoding/gob](https://pkg.go.dev/encoding/gob@go1.27.4) troca valores tipados entre programas Go por meio de `NewEncoder` e `NewDecoder`. Use esse formato para dados de origem confiável e combine a evolução dos campos entre os dois programas.

[encoding](https://pkg.go.dev/encoding@go1.27.4) reúne contratos comuns como `TextMarshaler` e `BinaryUnmarshaler`. Um tipo que implementa `MarshalText` pode escolher uma representação textual reutilizada por formatos que respeitem esse contrato.

## Exercício resolvido

Inclua a linha `CSS,zero`. O registro tem duas colunas válidas, mas a segunda falha em `Atoi`. Para informar onde a planilha precisa ser corrigida, chame `linha, coluna := r.FieldPos(1)` após a leitura bem-sucedida do registro. O índice do campo começa em zero e as posições devolvidas começam em um.
