Uma **remote procedure call**, ou RPC, envia o nome de uma operação e seus argumentos pela conexão. Um segundo programa executa a operação e devolve o resultado. Vamos reproduzir o fluxo com as duas pontas na memória da mesma aplicação.

## Registre o serviço

```go
package main

import (
    "fmt"
    "log"
    "net"
    "net/rpc"
    "net/rpc/jsonrpc"
)

type Aula struct{}
type Pedido struct { A, B int }

func (Aula) Somar(p Pedido, total *int) error {
    *total = p.A + p.B
    return nil
}

func main() {
    servidor := rpc.NewServer()
    if err := servidor.Register(Aula{}); err != nil { log.Fatal(err) }

    a, b := net.Pipe()
    go servidor.ServeCodec(jsonrpc.NewServerCodec(a))
    cliente := jsonrpc.NewClient(b)
    defer cliente.Close()

    var resultado int
    if err := cliente.Call("Aula.Somar", Pedido{15, 25}, &resultado); err != nil {
        log.Fatal(err)
    }
    fmt.Println(resultado)
}
```

[net/rpc](https://pkg.go.dev/net/rpc@go1.27.4) verifica a assinatura dos métodos oferecidos pelo serviço. Aqui o tipo `Aula` e o método `Somar` são exportados. A chamada fornece o pedido e um ponteiro para o destino da resposta. O método devolve `error` para indicar uma falha. O terminal mostra 40.

## Entenda o codec

Um **codec** prepara a representação enviada pela conexão e recupera as mensagens na chegada. A implementação padrão de `net/rpc` usa gob. [net/rpc/jsonrpc](https://pkg.go.dev/net/rpc/jsonrpc@go1.27.4) acrescenta um codec de JSON-RPC 1.0. No programa, as duas pontas usam esse formato. O [artigo sobre JSON-RPC e interfaces](https://go.dev/blog/json-rpc-tale-of-interfaces) mostra como essa separação permitiu reaproveitar o mecanismo de chamadas.

O package `net/rpc` está congelado para novos recursos. Ao manter uma integração existente, confira o protocolo e a versão exata. Uma chamada remota também depende de prazos e disponibilidade do outro lado. Um erro de comunicação pode chegar depois que o serviço já executou a operação.

## Exercício resolvido

Troque apenas o nome na chamada para `"Aula.Total"`. O servidor não encontra o método e `Call` retorna um erro. Como o nome viaja como string, a verificação só acontece durante a comunicação. Um teste de integração com as duas pontas ajuda a encontrar esse tipo de divergência.
