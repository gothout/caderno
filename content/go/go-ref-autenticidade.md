Você recebe um evento com o número de minutos registrados. Para confirmar a autenticidade, os dois serviços combinaram uma chave secreta e um algoritmo de autenticação. O **HMAC** associa o conteúdo da mensagem a essa chave. Quem conhece a chave consegue calcular e verificar o código.

## Faça uma verificação local

```go
package main

import (
    "crypto/hmac"
    "crypto/rand"
    "crypto/sha256"
    "fmt"
)

func codigo(key, data []byte) []byte {
    h := hmac.New(sha256.New, key)
    h.Write(data)
    return h.Sum(nil)
}

func main() {
    key := make([]byte, 32)
    rand.Read(key)
    original := []byte("minutos=25")
    assinatura := codigo(key, original)
    fmt.Println(hmac.Equal(assinatura, codigo(key, original)))
    fmt.Println(hmac.Equal(assinatura, codigo(key, []byte("minutos=20"))))
}
```

[crypto/hmac](https://pkg.go.dev/crypto/hmac@go1.27.4) oferece `New` para preparar o cálculo e `Equal` para comparar os códigos sem fazer uma comparação de strings que possa terminar ao encontrar a primeira diferença. A primeira resposta é verdadeira e a segunda é falsa. A chave deste exemplo dura somente até o fim do programa. Nenhum dos valores exibidos contém a chave.

O HMAC protege a autenticidade dos bytes cobertos pelo cálculo. A mensagem continua legível. Ele também não distingue automaticamente uma mensagem nova de uma repetição válida. Ao integrar um serviço, siga o contrato documentado para o corpo bruto, o horário e a identificação única de cada evento.

## Cada operação tem um papel

[crypto](https://pkg.go.dev/crypto@go1.27.4) define contratos como `Signer` e identificadores de algoritmos como `SHA256`. [crypto/subtle](https://pkg.go.dev/crypto/subtle@go1.27.4) oferece primitivas específicas, entre elas `ConstantTimeCompare`. Para códigos de autenticação, prefira a comparação dedicada do próprio package.

[crypto/hkdf](https://pkg.go.dev/crypto/hkdf@go1.27.4) deriva material de chave a partir de um segredo inicial com entropia adequada. O parâmetro `info` permite distinguir contextos de uso. [crypto/pbkdf2](https://pkg.go.dev/crypto/pbkdf2@go1.27.4) implementa PBKDF2 para casos que especificam a derivação a partir de uma senha, com salt e fator de trabalho. Esses parâmetros dependem do protocolo e do cenário de segurança.

[crypto/md5](https://pkg.go.dev/crypto/md5@go1.27.4) e [crypto/sha1](https://pkg.go.dev/crypto/sha1@go1.27.4) ainda aparecem em integrações antigas. Ambos têm limitações criptográficas conhecidas. Para uma nova verificação de integridade com uma referência confiável, examine os algoritmos atuais da [aula de hashes](go-ref-checksums.md).

## Exercício resolvido

Acrescente uma quebra de linha ao final de `original` apenas na verificação. O resultado muda para falso. Até uma alteração invisível no texto modifica os bytes autenticados. Quando um protocolo especifica o corpo original de um pedido, converter e reformatar o JSON antes de verificar pode produzir uma diferença semelhante.
