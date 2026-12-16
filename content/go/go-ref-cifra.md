Uma anotação privada precisa chegar ao armazenamento como dados cifrados. Na leitura, o programa deve detectar se alguém alterou o conteúdo. Uma construção **AEAD** oferece confidencialidade e autenticação e ainda pode associar a mensagem a dados externos, como o identificador do caderno.

## Um exemplo em memória

O programa cria uma chave aleatória para uso local e descarta tudo ao terminar. Ele não grava nem imprime a chave. Use apenas dados fictícios para experimentar.

```go
package main

import (
    "crypto/aes"
    "crypto/cipher"
    "crypto/rand"
    "fmt"
    "log"
)

func main() {
    key := make([]byte, 32)
    rand.Read(key)
    block, err := aes.NewCipher(key)
    if err != nil { log.Fatal(err) }
    box, err := cipher.NewGCMWithRandomNonce(block)
    if err != nil { log.Fatal(err) }

    id := []byte("caderno-1")
    data := box.Seal(nil, nil, []byte("rever interfaces"), id)
    texto, err := box.Open(nil, nil, data, id)
    if err != nil { log.Fatal(err) }
    fmt.Println(string(texto))

    _, err = box.Open(nil, nil, data, []byte("caderno-2"))
    fmt.Println("outro caderno aceito?", err == nil)
}
```

[crypto/aes](https://pkg.go.dev/crypto/aes@go1.27.4) constrói a cifra de bloco. [crypto/cipher](https://pkg.go.dev/crypto/cipher@go1.27.4) fornece a interface AEAD e o modo GCM usado aqui. O **nonce** é um valor que precisa ser único para cada cifragem com a mesma chave. A função específica `NewGCMWithRandomNonce` gera esse valor e o inclui no resultado. Por isso as duas operações recebem `nil` na posição do nonce. Essa convenção é própria dessa versão da API. O [contrato do construtor](https://pkg.go.dev/crypto/cipher@go1.27.4#NewGCMWithRandomNonce) limita o uso de uma chave a no máximo 2 elevado a 32 mensagens.

## O que fica associado ao conteúdo

O identificador do caderno está nos dados associados. Ele precisa estar disponível na leitura e precisa coincidir. A segunda tentativa devolve erro porque o identificador mudou. O aplicativo deve rejeitar o resultado sempre que `Open` indicar falha.

Para sistemas reais, a gestão das chaves envolve armazenamento protegido, rotação e recuperação. O exemplo descarta a chave ao sair e por isso não serviria para recuperar uma anotação depois de reiniciar o programa.

## Como reconhecer APIs legadas

[crypto/des](https://pkg.go.dev/crypto/des@go1.27.4) oferece DES e Triple DES para código legado. [crypto/rc4](https://pkg.go.dev/crypto/rc4@go1.27.4) implementa a antiga cifra RC4. Esses algoritmos são considerados inseguros e não devem ser escolhidos para novos sistemas. [crypto/fips140](https://pkg.go.dev/crypto/fips140@go1.27.4) permite consultar o modo do módulo criptográfico, por exemplo com `Enabled` e `Version`. Para requisitos formais, consulte a documentação de [FIPS 140-3 no Go](https://go.dev/doc/security/fips140).

## Exercício resolvido

Chame `Seal` duas vezes para o mesmo texto e identificador. As saídas normalmente diferem porque cada operação escolhe um novo nonce aleatório. Um teste adequado confirma que ambas retornam o texto esperado após a abertura e que a abertura com outro identificador falha.
