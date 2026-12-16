Uma equipe distribui arquivos de exercícios. Uma pessoa conserva a chave privada de assinatura. Os leitores recebem uma chave pública previamente autenticada e podem conferir os arquivos. Ao contrário de uma chave secreta compartilhada, essa chave de verificação não permite produzir novas assinaturas válidas em nome da equipe.

## Assine um texto de prática

```go
package main

import (
    "crypto/ed25519"
    "crypto/rand"
    "fmt"
    "log"
)

func main() {
    pub, priv, err := ed25519.GenerateKey(rand.Reader)
    if err != nil { log.Fatal(err) }
    aula := []byte("exercício 7")
    assinatura := ed25519.Sign(priv, aula)
    fmt.Println(ed25519.Verify(pub, aula, assinatura))
    fmt.Println(ed25519.Verify(pub, []byte("exercício 8"), assinatura))
}
```

[crypto/ed25519](https://pkg.go.dev/crypto/ed25519@go1.27.4) fornece geração de chaves, assinatura e verificação. O exemplo usa as chaves apenas durante a execução. A assinatura confirma a relação entre aqueles bytes e a chave usada na verificação. A associação da chave pública à equipe precisa ser confirmada por outro canal confiável.

## Leia os nomes de um protocolo

[crypto/ecdsa](https://pkg.go.dev/crypto/ecdsa@go1.27.4) implementa assinaturas ECDSA e oferece `SignASN1` e `VerifyASN1`. [crypto/rsa](https://pkg.go.dev/crypto/rsa@go1.27.4) reúne operações como `SignPSS` e `VerifyPSS`. Cada protocolo define o algoritmo, a representação da chave e o tratamento do conteúdo. [crypto/dsa](https://pkg.go.dev/crypto/dsa@go1.27.4) é legado e sua própria documentação desaconselha novos usos.

Para estabelecer um segredo compartilhado, [crypto/ecdh](https://pkg.go.dev/crypto/ecdh@go1.27.4) oferece curvas como `X25519` e o método `ECDH`. O package [crypto/elliptic](https://pkg.go.dev/crypto/elliptic@go1.27.4) reúne representações de curvas conhecidas, como `P256`. Para as operações completas, prefira as APIs específicas de assinatura ou acordo de chaves. [crypto/hpke](https://pkg.go.dev/crypto/hpke@go1.27.4) combina encapsulamento de chave, derivação e criptografia autenticada para protocolos que usam Hybrid Public Key Encryption.

## Novas famílias de algoritmos

[crypto/mlkem](https://pkg.go.dev/crypto/mlkem@go1.27.4) implementa o mecanismo de encapsulamento ML-KEM. Uma parte encapsula um segredo para a chave pública e outra o recupera com a chave privada. [crypto/mlkem/mlkemtest](https://pkg.go.dev/crypto/mlkem/mlkemtest@go1.27.4) fornece operações determinísticas para vetores de teste, como `Encapsulate768`. Seu propósito é verificar implementações em testes.

[crypto/mldsa](https://pkg.go.dev/crypto/mldsa@go1.27.4) implementa assinaturas ML-DSA. A API oferece conjuntos de parâmetros, como `MLDSA65`, e operações de geração de chave e verificação. ML-KEM e ML-DSA têm funções diferentes no protocolo. Para transporte de aplicações, prefira a negociação já implementada pelo TLS.

## Exercício resolvido

Execute `GenerateKey` uma segunda vez e use a nova chave pública para verificar a assinatura original. Agora a verificação falha mesmo com o texto intacto. Por isso atualizar uma chave de assinatura exige um processo de distribuição confiável para as chaves de verificação.
