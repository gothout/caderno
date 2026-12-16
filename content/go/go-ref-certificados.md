O endereço começa com HTTPS. Antes de confiar nas respostas, o cliente verifica a identidade do servidor e estabelece uma conexão protegida. O protocolo **TLS** cuida dessa negociação. Vamos observar os dados de uma conexão de teste criada no próprio programa.

## Estabeleça uma conexão local

```go
package main

import (
    "crypto/tls"
    "fmt"
    "log"
    "net/http"
    "net/http/httptest"
)

func main() {
    servidor := httptest.NewTLSServer(http.HandlerFunc(
        func(w http.ResponseWriter, r *http.Request) {
            fmt.Fprintln(w, "ok")
        },
    ))
    defer servidor.Close()

    resp, err := servidor.Client().Get(servidor.URL)
    if err != nil { log.Fatal(err) }
    defer resp.Body.Close()
    state := resp.TLS
    fmt.Println(tls.VersionName(state.Version))
    fmt.Println("cadeias verificadas", len(state.VerifiedChains))
    cert := state.PeerCertificates[0]
    fmt.Println("emissor", cert.Issuer)
    fmt.Println("expiração", cert.NotAfter)
}
```

O cliente entregue por `servidor.Client()` confia no certificado usado pelo servidor de teste. O exemplo não desativa a verificação. A versão mostrada pode variar conforme a implementação e a configuração do ambiente.

## Interprete os campos

[crypto/tls](https://pkg.go.dev/crypto/tls@go1.27.4) define `Config` e `ConnectionState`. Em serviços HTTP comuns, o transporte padrão faz a negociação. Quando o aplicativo usa certificados próprios, `LoadX509KeyPair` carrega o par de certificado e chave privada.

[crypto/x509](https://pkg.go.dev/crypto/x509@go1.27.4) fornece `Certificate`, `CertPool` e `VerifyOptions`. Ler os bytes com `ParseCertificate` decodifica a estrutura. Estabelecer confiança exige verificar a cadeia, a finalidade, o período de validade e o nome esperado conforme a operação. `VerifyHostname` avalia a correspondência com o nome, mas essa operação isolada não comprova toda a cadeia.

[crypto/x509/pkix](https://pkg.go.dev/crypto/x509/pkix@go1.27.4) representa estruturas como `Name` e `Extension`. `cert.Issuer` contém dados sobre o emissor. Ao diagnosticar uma falha, compare também os nomes alternativos de domínio do certificado e o endereço solicitado. Um rótulo legível de organização por si só não identifica o serviço.

## Exercício resolvido

Por que uma chamada ao mesmo servidor com outro cliente padrão pode falhar? O cliente fornecido por `httptest` conhece a raiz de confiança daquele teste. Um cliente externo pode não conhecê-la. Em uma aplicação real, confira a cadeia apresentada, o relógio, o nome solicitado e a configuração de confiança antes de tentar trocar qualquer parâmetro do protocolo.
