Uma busca por `"ção"` em uma anotação pode retornar uma posição diferente daquela que você contaria visualmente. A string de Go contém bytes. Quando o texto está em UTF-8, um código Unicode pode ocupar vários desses bytes. Vamos observar as duas medidas e preparar uma linha de dados para o aplicativo.

## Separe o rótulo do conteúdo

```go
package main

import (
    "bytes"
    "fmt"
    "strings"
    "unicode"
    "unicode/utf8"
)

func main() {
    label, value, ok := strings.Cut("título: ação", ":")
    if !ok { return }
    value = strings.TrimSpace(value)
    fmt.Println(label, len(value), utf8.RuneCountInString(value))
    var out bytes.Buffer
    for pos, r := range value {
        fmt.Println(pos, string(r))
        out.WriteRune(unicode.ToUpper(r))
    }
    fmt.Println(out.String())
}
```

O programa informa seis bytes e quatro runes para `ação`. As posições produzidas pelo `range` são zero, um, três e cinco. Depois de ler `ç`, a posição avança dois bytes. A última linha mostra `AÇÃO`.

## Qual representação escolher?

[strings](https://pkg.go.dev/strings@go1.27.4) trabalha com strings imutáveis. `Cut` faz uma única separação e devolve uma indicação de sucesso. `Fields` divide por espaços em branco. `ReplaceAll` substitui ocorrências e `Builder` ajuda a construir texto em etapas. Quando você só precisa percorrer palavras, `FieldsSeq` produz uma sequência para uso com `range`.

[bytes](https://pkg.go.dev/bytes@go1.27.4) oferece operações semelhantes sobre `[]byte` e inclui `Buffer` para acumular ou consumir bytes. `Buffer.Bytes` pode expor o armazenamento interno. Se o resultado for guardado após outras escritas, considere `bytes.Clone` para fazer uma cópia independente.

[unicode](https://pkg.go.dev/unicode@go1.27.4) classifica runes com `IsLetter`, `IsDigit` e `IsSpace`. [unicode/utf8](https://pkg.go.dev/unicode/utf8@go1.27.4) fornece `ValidString` e `DecodeRuneInString` para validar e ler texto UTF-8. [unicode/utf16](https://pkg.go.dev/unicode/utf16@go1.27.4) aparece em integrações que usam unidades de 16 bits. `utf16.Encode([]rune("Go"))` produz duas unidades, enquanto um código acima de U+FFFF precisa de um par.

## Exercício resolvido

Compare `"é"` e `"e\u0301"` com `utf8.RuneCountInString`. A primeira string tem uma rune e a segunda tem duas, ainda que apareçam quase iguais na tela. Contar símbolos percebidos pela pessoa exige lidar também com agrupamentos de caracteres. Se o requisito for apenas validar os bytes recebidos, `utf8.ValidString` responde diretamente à pergunta.
