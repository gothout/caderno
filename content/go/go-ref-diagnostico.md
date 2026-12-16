O relatório demora três segundos, mas o computador parece ocioso. O tempo total inclui espera por arquivos, rede e outras goroutines. Um **CPU profile** estima onde a CPU trabalhou. Um **execution trace** registra eventos que permitem reconstruir períodos de execução e espera. Escolher a medida certa muda a investigação.

## Construa duas situações conhecidas

Crie uma pasta de prática com `go mod init example/perfil` e salve `perfil_test.go`. Rode os experimentos com Go 1.27.

```go
package perfil

import (
    "strings"
    "testing"
    "time"
)

func BenchmarkContar(b *testing.B) {
    texto := strings.Repeat("Go e HTML\n", 10000)
    for b.Loop() {
        strings.Count(texto, "Go")
    }
}

func TestEspera(t *testing.T) {
    pronto := make(chan struct{})
    go func() {
        time.Sleep(20 * time.Millisecond)
        close(pronto)
    }()
    <-pronto
}
```

Um **benchmark** executa uma operação muitas vezes para medir seu custo. A preparação fica antes de `b.Loop`. O teste cria uma espera conhecida de pelo menos vinte milissegundos. Meça cada experiência em separado para diminuir a interferência entre elas.

```bash
go test -run '^$' -bench Contar -benchmem -cpuprofile=cpu.pprof .
go tool pprof -top cpu.pprof
go test -run '^TestEspera$' -trace=espera.out .
go tool trace espera.out
```

Na tabela de `pprof`, `flat` representa amostras atribuídas à própria função. `cum` inclui também os caminhos chamados por ela. No trace, encontre a goroutine que aguarda o channel. Quando ela está bloqueada, sua espera quase não aparece no profile de CPU. O atraso continua existindo para quem aguarda o resultado.

## Escolha uma próxima medida

Se o programa cria objetos demais, use `-memprofile=mem.pprof` e compare `go tool pprof -alloc_space -top mem.pprof` com `go tool pprof -inuse_space -top mem.pprof`. O primeiro mostra alocações acumuladas por amostragem. O segundo destaca memória ainda em uso no momento relevante do profile. Para investigar contenção, considere os profiles de bloqueio e mutex. Faça cada medição com uma pergunta em mente e compare cargas equivalentes.

Um **debugger** permite interromper o programa em um ponto e observar parâmetros e variáveis. O [guia de GDB](https://go.dev/doc/gdb) descreve limitações para goroutines e valores otimizados, além da opção de usar Delve. Um build local com `go build -gcflags='all=-N -l' .` desativa otimizações e inlining para facilitar a inspeção. Não use esse binário como referência de desempenho.

## Exercício resolvido

Multiplique a pausa por cinco. A duração do teste sobe para aproximadamente um décimo de segundo, mas a quantidade de cálculo quase não muda. Essa diferença explica por que procurar apenas funções caras pode deixar uma espera importante fora do diagnóstico.
