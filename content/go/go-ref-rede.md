O frontend quer buscar uma aula sobre `Go & HTML`. Concatenar esse título diretamente à URL pode transformar o sinal de `&` no início de outro parâmetro. Para construir um endereço corretamente, separe a localização do servidor, o caminho e os parâmetros da consulta.

## Monte uma URL sem abrir uma conexão

```go
package main

import (
    "fmt"
    "net"
    "net/netip"
    "net/url"
)

func main() {
    ip := netip.IPv6Loopback()
    destino := url.URL{
        Scheme: "http",
        Host: net.JoinHostPort(ip.String(), "8080"),
        Path: "/aulas/revisão",
    }
    q := destino.Query()
    q.Set("titulo", "Go & HTML")
    q.Add("tag", "web")
    q.Add("tag", "go")
    destino.RawQuery = q.Encode()
    fmt.Println(destino.String())
    fmt.Println(destino.Query().Get("titulo"))
    fmt.Println(destino.Query()["tag"])
}
```

[net/url](https://pkg.go.dev/net/url@go1.27.4) representa uma URL por componentes. O campo `Path` recebe o caminho decodificado. `String` cuida da representação final. `Query` devolve uma coleção de parâmetros isolada da URL original. É preciso atribuir `q.Encode()` a `RawQuery` para gravar a mudança. A leitura do título devolve o texto completo e a leitura das tags produz dois valores.

## O endereço não é só uma string

[net/netip](https://pkg.go.dev/net/netip@go1.27.4) representa um IP com `Addr` e um IP acompanhado de porta com `AddrPort`. O endereço de loopback IPv6 representa a própria máquina. Como ele contém dois-pontos, a porta precisa ficar fora de colchetes. [net](https://pkg.go.dev/net@go1.27.4) resolve essa composição com `JoinHostPort`. A operação inversa é `SplitHostPort`.

Ao abrir uma conexão, `net.Conn` oferece leitura, escrita e prazos. Uma leitura parcial é normal. O protocolo precisa dizer como reconhecer o fim de uma mensagem. Para experimentar uma conexão em memória, `net.Pipe` entrega duas pontas ligadas. Uma das pontas precisa ler enquanto a outra escreve.

## Exercício resolvido

Troque o segundo `Add` por `Set("tag", "go")`. O resultado passa a conter apenas a tag Go. `Set` substitui todos os valores da chave, enquanto `Add` preserva os anteriores. A operação `Get` devolve apenas o primeiro valor. Use a indexação direta quando precisar da lista inteira.
