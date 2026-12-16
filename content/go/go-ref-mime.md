Um formulário pode carregar um título, uma descrição e um arquivo. Para preservar cada parte com seus próprios cabeçalhos, o navegador usa o formato `multipart/form-data`. As partes ficam separadas por um delimitador chamado **boundary**.

## Escreva e leia duas partes em memória

```go
package main

import (
    "bytes"
    "fmt"
    "io"
    "log"
    "mime"
    "mime/multipart"
)

func main() {
    var body bytes.Buffer
    w := multipart.NewWriter(&body)
    if err := w.WriteField("titulo", "Resumo"); err != nil { log.Fatal(err) }
    file, err := w.CreateFormFile("arquivo", "go.txt")
    if err != nil { log.Fatal(err) }
    if _, err := io.WriteString(file, "Estudar Go"); err != nil { log.Fatal(err) }
    if err := w.Close(); err != nil { log.Fatal(err) }

    tipo, params, err := mime.ParseMediaType(w.FormDataContentType())
    if err != nil { log.Fatal(err) }
    fmt.Println(tipo)
    r := multipart.NewReader(&body, params["boundary"])
    for {
        p, err := r.NextPart()
        if err == io.EOF { break }
        if err != nil { log.Fatal(err) }
        fmt.Println(p.FormName(), p.FileName())
        p.Close()
    }
}
```

[mime](https://pkg.go.dev/mime@go1.27.4) separa o tipo de conteúdo dos parâmetros. [mime/multipart](https://pkg.go.dev/mime/multipart@go1.27.4) cuida do delimitador e da leitura por partes. Na saída, a primeira parte tem nome `titulo` e nenhum nome de arquivo. A segunda tem o campo `arquivo` e o nome `go.txt`. Trate nomes enviados pelo cliente como dados informativos. Para armazenamento, use nomes controlados pelo servidor e limite tamanhos.

## Como essas ideias aparecem no e-mail

[net/mail](https://pkg.go.dev/net/mail@go1.27.4) interpreta endereços e mensagens. `ParseAddress` separa o nome de exibição e o endereço. `ReadMessage` devolve cabeçalhos e um Reader para o corpo. O nome exibido não comprova quem enviou a mensagem.

[net/textproto](https://pkg.go.dev/net/textproto@go1.27.4) lida com protocolos de texto e cabeçalhos MIME por meio de `Reader` e `MIMEHeader`. [mime/quotedprintable](https://pkg.go.dev/mime/quotedprintable@go1.27.4) codifica e decodifica conteúdos em que determinados bytes são escritos como sequências de caracteres ASCII. Para cabeçalhos com nomes acentuados codificados, examine `mime.WordDecoder`.

[net/smtp](https://pkg.go.dev/net/smtp@go1.27.4) implementa o protocolo de transferência de e-mail. Ele permanece disponível para manutenção de integrações e está congelado para novos recursos. Montar o conteúdo MIME e transportá-lo pelo protocolo são etapas separadas.

## Exercício resolvido

Por que `w.Close()` vem antes da leitura? O fechamento inclui o delimitador final. Sem ele, o Reader pode encontrar o fim dos bytes antes de receber uma mensagem completa. Confira sempre o erro de fechamento quando o writer precisa concluir a representação.
