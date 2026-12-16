Um servidor local entrega um cookie no primeiro acesso. No segundo pedido, ele usa esse pequeno dado para reconhecer a visita. O teste precisa conferir os dois lados da conversa sem depender de uma conexão com a internet.

## Exercite duas requisições

```go
package main

import (
    "fmt"
    "io"
    "log"
    "net/http"
    "net/http/cookiejar"
    "net/http/httptest"
    "time"
)

func main() {
    server := httptest.NewServer(http.HandlerFunc(
        func(w http.ResponseWriter, r *http.Request) {
            if _, err := r.Cookie("visita"); err == nil {
                fmt.Fprint(w, "voltou")
                return
            }
            http.SetCookie(w, &http.Cookie{
                Name: "visita", Value: "sim", Path: "/", HttpOnly: true,
            })
            fmt.Fprint(w, "primeiro acesso")
        },
    ))
    defer server.Close()
    jar, err := cookiejar.New(nil)
    if err != nil { log.Fatal(err) }
    client := server.Client()
    client.Timeout = 2 * time.Second
    client.Jar = jar

    for range 2 {
        resp, err := client.Get(server.URL)
        if err != nil { log.Fatal(err) }
        body, err := io.ReadAll(io.LimitReader(resp.Body, 1024))
        resp.Body.Close()
        if err != nil { log.Fatal(err) }
        fmt.Println(resp.StatusCode, string(body))
    }
}
```

[net/http](https://pkg.go.dev/net/http@go1.27.4) reúne o cliente e o servidor. O cliente pode ser reutilizado para aproveitar conexões. Mesmo quando a chamada devolve erro nulo, o status HTTP ainda pode representar um problema, como `404`. Leia o status e feche o corpo de cada resposta. Aqui o limite de leitura é suficiente para mensagens conhecidas e curtas.

[net/http/httptest](https://pkg.go.dev/net/http/httptest@go1.27.4) abre um serviço local temporário e fornece o cliente para o teste. Para testar apenas o handler, sem abrir uma porta, consulte o exemplo com [ResponseRecorder](teste-http.md). [net/http/cookiejar](https://pkg.go.dev/net/http/cookiejar@go1.27.4) gerencia o armazenamento de cookies em memória. O exemplo com opções vazias vale para o endereço local controlado. Em clientes que visitam domínios diferentes, configure a lista de sufixos públicos conforme o contrato do package.

## Diagnóstico e integrações existentes

[net/http/httptrace](https://pkg.go.dev/net/http/httptrace@go1.27.4) expõe eventos do lado cliente. Um `ClientTrace` associado ao contexto pode informar, por exemplo, se uma conexão foi reutilizada. [net/http/httputil](https://pkg.go.dev/net/http/httputil@go1.27.4) inclui `ReverseProxy` e ferramentas de inspeção como `DumpResponse`. Evite expor cookies, cabeçalhos de autorização ou dados privados nessa inspeção.

Em algumas hospedagens, outro servidor encaminha pedidos para um processo auxiliar. [net/http/cgi](https://pkg.go.dev/net/http/cgi@go1.27.4) adapta CGI a handlers Go. [net/http/fcgi](https://pkg.go.dev/net/http/fcgi@go1.27.4) trata FastCGI com um processo reutilizável. Ambos fazem sentido quando o ambiente já adota esses protocolos.

## Exercício resolvido

Remova `client.Jar = jar` e também as linhas de criação do jar e seu import. As duas respostas passam a dizer `primeiro acesso`. Receber um cabeçalho `Set-Cookie` e enviar o cookie em uma solicitação futura são operações distintas. Neste teste o dado indica apenas uma visita e não autentica uma pessoa.
