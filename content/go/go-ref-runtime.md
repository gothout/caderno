Uma exportação grande terminou. A tela voltou ao normal, mas a equipe quer confirmar se as tarefas auxiliares também terminaram. O **runtime** gerencia a execução das goroutines, a memória e parte da comunicação com o sistema. Ele oferece diferentes maneiras de observar o programa.

## Tire uma fotografia do processo

```go
package main

import (
    "fmt"
    "runtime"
    "runtime/debug"
    "runtime/metrics"
)

func main() {
    fmt.Println(runtime.GOOS, runtime.GOARCH, runtime.NumGoroutine())
    if info, ok := debug.ReadBuildInfo(); ok {
        fmt.Println(info.GoVersion)
    }
    amostras := []metrics.Sample{
        {Name: "/gc/heap/allocs:bytes"},
        {Name: "/gc/heap/live:bytes"},
    }
    metrics.Read(amostras)
    for _, a := range amostras {
        if a.Value.Kind() == metrics.KindUint64 {
            fmt.Println(a.Name, a.Value.Uint64())
        }
    }
}
```

[runtime](https://pkg.go.dev/runtime@go1.27.4) oferece `NumGoroutine` para contar goroutines existentes naquele instante e `GOMAXPROCS(0)` para consultar o limite atual de execução simultânea de código Go. [runtime/debug](https://pkg.go.dev/runtime/debug@go1.27.4) permite ler informações de build e capturar a stack da goroutine atual com `Stack`.

[runtime/metrics](https://pkg.go.dev/runtime/metrics@go1.27.4) fornece medidas com nomes e unidades. A primeira amostra representa o volume acumulado de alocações no heap. A segunda reflete os dados vivos estimados pelo último ciclo relevante do GC e pode ainda aparecer como zero em programas pequenos. Use `metrics.All` para conhecer os nomes disponíveis na versão em execução.

## Vá do indicador à causa

[runtime/pprof](https://pkg.go.dev/runtime/pprof@go1.27.4) fornece profiles como `Lookup("goroutine")` e `WriteHeapProfile`. [net/http/pprof](https://pkg.go.dev/net/http/pprof@go1.27.4) permite disponibilizar profiles por HTTP e registra rotas no mux padrão ao ser importado. Restrinja informações de diagnóstico a um ambiente privado e separado do tráfego público.

[runtime/trace](https://pkg.go.dev/runtime/trace@go1.27.4) permite acompanhar eventos no tempo e marcar trechos de trabalho com `WithRegion`. Um `FlightRecorder` pode conservar uma janela recente de eventos para investigação. A [aula de diagnóstico](go-ref-diagnostico.md) mostra como abrir os arquivos.

## Nem toda medição exige uma API pública

[runtime/coverage](https://pkg.go.dev/runtime/coverage@go1.27.4) grava metadados e contadores em programas instrumentados com `-cover`. [runtime/race](https://pkg.go.dev/runtime/race@go1.27.4) integra a implementação do detector de data races e não expõe símbolos públicos. Para usá-lo, habilite `go test -race` conforme a [aula de concorrência](go-ref-race.md).

[runtime/secret](https://pkg.go.dev/runtime/secret@go1.27.4) é experimental, condicionado a `GOEXPERIMENT=runtimesecret`. A função `Do` cria um contexto de execução com cuidados adicionais na limpeza de determinadas áreas de memória. Ela não garante remoção de todas as cópias de um dado, inclusive as mantidas pelo próprio aplicativo.

## Exercício resolvido

Uma medição passou de cinco para seis goroutines. Isso comprova vazamento? Uma tarefa temporária também aumenta o contador. Compare várias repetições após a mesma etapa de encerramento. Se o número continuar crescendo, procure stacks repetidas em espera e confira como as tarefas recebem o cancelamento.
