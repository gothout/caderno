Seu programa aceita um número de minutos ou informa que a entrada é inválida. Um teste com 25 minutos pode passar mesmo que a mensagem de erro esteja errada. A **coverage** mede quais instruções foram alcançadas. Vamos comparar o relatório de um teste de função com o de um executável usado de duas maneiras.

## Prepare o programa

Em uma pasta vazia, rode `go mod init example/meta`. Salve o código em `main.go`.

```go
package main

import (
    "fmt"
    "os"
    "strconv"
)

func meta(texto string) string {
    n, err := strconv.Atoi(texto)
    if err != nil || n <= 0 {
        return "minutos inválidos"
    }
    return fmt.Sprintf("%d minutos", n)
}

func main() {
    if len(os.Args) != 2 {
        fmt.Println("informe uma duração")
        return
    }
    fmt.Println(meta(os.Args[1]))
}
```

Em `main_test.go`, crie o primeiro teste.

```go
package main

import "testing"

func TestMeta(t *testing.T) {
    if got := meta("25"); got != "25 minutos" {
        t.Fatalf("resposta inesperada: %q", got)
    }
}
```

```bash
go test -coverprofile=unit.out .
go tool cover -func=unit.out
go tool cover -html=unit.out -o unit.html
```

Abra `unit.html` no navegador. O teste passa pela conversão e pela mensagem de sucesso. A função `main` permanece sem uso. Um teste de `meta` não verifica diretamente a leitura de argumentos do terminal.

## Meça execuções do binário

O parâmetro `-cover` acrescenta contadores ao programa. A variável `GOCOVERDIR` indica uma pasta já existente para os resultados. Em uma pasta nova para este experimento, use os comandos do Bash.

```bash
mkdir normal invalida
go build -cover -o meta .
GOCOVERDIR=normal ./meta 25
GOCOVERDIR=invalida ./meta zero
go tool covdata percent -i=normal
go tool covdata percent -i=normal,invalida
go tool covdata textfmt -i=normal,invalida -o aplicativo.out
go tool cover -func=aplicativo.out
```

O Go registra metadados sobre o código instrumentado e contadores de cada execução. `covdata` lê essas pastas. A opção `textfmt` permite reutilizar `go tool cover`. Se houver vários conjuntos de execuções, `go tool covdata merge -i=normal,invalida -o=unida` reúne os dados em outra pasta criada previamente.

Por padrão, a instrumentação do binário privilegia os packages do módulo principal. `-coverpkg` permite indicar outros padrões. Para aplicações de longa duração, [runtime/coverage](https://pkg.go.dev/runtime/coverage@go1.27.4) permite solicitar a gravação dos metadados e contadores durante a execução.

## Exercício resolvido

Ainda falta o caminho em que ninguém informou a duração. Execute `GOCOVERDIR=invalida ./meta` e repita o relatório combinado. Agora as duas saídas de `main` foram exercitadas. Mesmo se aparecer 100%, experimente `./meta -5`. A execução dessa entrada acrescenta uma hipótese importante sobre números negativos, embora possa não aumentar o indicador. Cobertura mede passagem pelo código. A correção de cada resposta depende das verificações do teste.
