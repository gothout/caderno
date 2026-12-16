Você quer mostrar a versão do Go instalada na máquina. O programa precisa localizar o executável, passar argumentos, capturar a resposta e desistir se a operação demorar demais. Vamos executar apenas uma consulta local e usar o contexto para controlar o tempo.

## Um comando com cancelamento

```go
package main

import (
    "context"
    "fmt"
    "os"
    "os/exec"
    "os/signal"
    "time"
)

func main() {
    parent, stop := signal.NotifyContext(context.Background(), os.Interrupt)
    defer stop()
    ctx, cancel := context.WithTimeout(parent, 3*time.Second)
    defer cancel()

    cmd := exec.CommandContext(ctx, "go", "version")
    data, err := cmd.Output()
    if err != nil {
        if ctx.Err() != nil {
            fmt.Println("operação interrompida:", ctx.Err())
            return
        }
        fmt.Println("comando:", err)
        return
    }
    fmt.Print(string(data))
}
```

[os/exec](https://pkg.go.dev/os/exec@go1.27.4) localiza o programa e monta uma chamada com argumentos separados. A opção `Output` captura a saída padrão, chamada **stdout**. `CombinedOutput` reúne também a saída de erros, chamada **stderr**. Para comandos que produzem muitos dados, encaminhe a saída para um Writer adequado em vez de acumulá-la inteira.

## Quem pode encerrar a operação?

[os/signal](https://pkg.go.dev/os/signal@go1.27.4) recebe avisos do sistema operacional. `NotifyContext` cria um contexto que também pode ser cancelado ao receber o sinal indicado, como a interrupção de teclado. A função `stop` libera o registro. Em [context](https://pkg.go.dev/context@go1.27.4), `WithTimeout` cria um prazo para aquela operação e `cancel` libera recursos quando a chamada termina.

O cancelamento de um comando atua sobre o processo iniciado. Um programa que cria outros processos pode exigir uma estratégia adicional de encerramento. Para evitar depender da interpretação de um shell, passe cada argumento diretamente a `CommandContext`. Mantenha o nome do programa sob controle da aplicação.

## Informações locais

[os/user](https://pkg.go.dev/os/user@go1.27.4) oferece `Current` para consultar a conta do sistema operacional. Para descobrir a pasta adequada de arquivos do aplicativo, verifique `os.UserConfigDir` ou `os.UserCacheDir`. `os.LookupEnv` distingue uma variável ausente de uma variável definida com uma string vazia.

## Exercício resolvido

Como diferenciar um programa ausente de um processo que iniciou e terminou com erro? Use `exec.LookPath("go")` para investigar a resolução do caminho. Na execução, examine se `errors.As` encontra um `*exec.ExitError`. Esse tipo representa um programa que chegou a iniciar e terminou sem sucesso. O método `ExitCode` informa o código devolvido quando disponível.
