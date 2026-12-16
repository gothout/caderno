Um relatório de atividade precisa responder quantas aulas terminaram e quanto tempo durou cada uma. Uma mensagem solta ajuda quem está olhando o terminal. Campos de nome e valor permitem filtrar os registros sem depender da ordem das palavras.

## Registre campos tipados

```go
package main

import (
    "expvar"
    "fmt"
    "log/slog"
    "os"
)

func main() {
    h := slog.NewJSONHandler(os.Stdout, nil)
    logger := slog.New(h).With("trilha", "go")
    var concluidas expvar.Int
    for _, minutos := range []int{15, 20} {
        concluidas.Add(1)
        logger.Info("aula concluída", slog.Int("minutos", minutos))
    }
    fmt.Println("Total:", concluidas.Value())
}
```

[log/slog](https://pkg.go.dev/log/slog@go1.27.4) separa a construção de um evento de seu destino. Um **handler** escolhe quais registros aceitar e como escrevê-los. `With` cria um logger que inclui o campo `trilha` em cada evento. A primeira chamada registra quinze minutos e a segunda vinte. Os horários dependem do momento da execução.

Use `Debug` para investigação detalhada, `Info` para acontecimentos esperados, `Warn` para uma condição que merece atenção e `Error` para uma operação que falhou. O nível precisa fazer sentido para quem vai investigar o sistema. Evite incluir tokens, senhas e conteúdo privado das anotações.

## Contador e registro respondem a perguntas diferentes

[expvar](https://pkg.go.dev/expvar@go1.27.4) contém tipos como `Int`, `Float` e `Map`. Aqui usamos um contador local. `expvar.NewInt` também publica uma variável pelo nome. A importação do package registra um handler no mux HTTP padrão em `/debug/vars`. Em um serviço web, mantenha rotas de diagnóstico separadas das páginas públicas.

[log](https://pkg.go.dev/log@go1.27.4) fornece um logger mais simples com prefixo, destino e flags de data e hora. `log.Fatal` encerra o processo após registrar a mensagem, de modo que chamadas adiadas com `defer` não são executadas. [log/syslog](https://pkg.go.dev/log/syslog@go1.27.4) integra registros com serviços syslog em ambientes compatíveis.

## Exercício resolvido

Troque `slog.NewJSONHandler` por `slog.NewTextHandler`. Os campos são os mesmos, mas a forma de apresentação muda. Se implementar seu próprio handler, [testing/slogtest](https://pkg.go.dev/testing/slogtest@go1.27.4) ajuda a conferir o tratamento de atributos, grupos e níveis. Com `TestHandler`, forneça uma função que devolve os registros processados para comparação.
