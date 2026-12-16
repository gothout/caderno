Uma função que funciona corretamente ainda pode fazer trabalho desnecessário. Vamos medir o custo de montar um texto com os títulos de 100 aulas. O objetivo é comparar duas implementações com o mesmo resultado.

## Uma hipótese verificável

Ao usar `+=` repetidamente em uma string acumulada, o programa pode copiar cada vez mais bytes do prefixo que já estava pronto. A alternativa `strings.Join` conhece os fragmentos e consegue planejar a construção da saída.

Crie uma pasta nova, execute `go mod init exemplo.local/medicao` e use Go 1.24 ou posterior para `b.Loop`. Salve o texto em `indice_test.go`.

```go
package medicao

import (
    "slices"
    "strings"
    "testing"
)

func concatenar(titulos []string) string {
    var saida string
    for i, titulo := range titulos {
        if i > 0 {
            saida += "\n"
        }
        saida += titulo
    }
    return saida
}

func TestIndice(t *testing.T) {
    casos := [][]string{nil, {"Go"}, {"Go", "Vue"}, {"", "Hoje", ""}}
    for _, itens := range casos {
        if concatenar(itens) != strings.Join(itens, "\n") {
            t.Fatalf("resultados diferentes para %q", itens)
        }
    }
}

func BenchmarkIndice(b *testing.B) {
    titulos := slices.Repeat([]string{"Um título de exemplo"}, 100)
    b.Run("mais", func(b *testing.B) {
        b.ReportAllocs()
        for b.Loop() {
            concatenar(titulos)
        }
    })
    b.Run("join", func(b *testing.B) {
        b.ReportAllocs()
        for b.Loop() {
            strings.Join(titulos, "\n")
        }
    })
}
```

## Colete amostras

```bash
go test ./...
go test -run '^$' -bench BenchmarkIndice -benchmem -count=5
```

O primeiro comando verifica a equivalência nos casos selecionados. No segundo, `-run '^$'` deixa os testes comuns de fora, `-bench` escolhe a medição e `-count=5` produz amostras repetidas.

- `ns/op` indica o tempo médio por operação, em nanossegundos.
- `B/op` indica a quantidade de bytes alocados no heap por operação.
- `allocs/op` indica o número de alocações no heap por operação.

Os resultados dependem da máquina, da versão de Go e da carga do sistema. Evite comparar duas versões enquanto uma delas disputa CPU com tarefas pesadas. Use o mesmo conjunto de entrada.

## Descubra onde o tempo foi gasto

```bash
go test -run '^$' -bench BenchmarkIndice -cpuprofile cpu.out -memprofile mem.out
go tool pprof -top cpu.out
go tool pprof -top -alloc_space mem.out
```

O perfil de CPU é uma amostra dos pontos em que o programa executava trabalho. Em `flat` aparece o custo diretamente atribuído à função. Em `cum` aparece também o custo das funções chamadas por ela. O perfil de memória com `-alloc_space` mostra os bytes alocados ao longo do tempo. Já `-inuse_space` representa a estimativa do que continua em uso.

Um volume grande de alocações temporárias pode aumentar o trabalho do coletor de lixo. Um crescimento persistente de memória em uso pode indicar que referências a dados antigos continuam alcançáveis. São diagnósticos diferentes.

## Exercício e resultado esperado

Repita o teste com 1, 10 e 1.000 títulos. Com uma única entrada, as duas funções podem devolver a string existente sem reservar espaço adicional. Ao aumentar o número de entradas, compare como cresce a quantidade de bytes alocados. Na concatenação repetida, o mesmo prefixo participa de muitas novas strings.

Use `strings.Join` quando já tiver os fragmentos. Para gerar o conteúdo enquanto percorre dados, experimente `strings.Builder`. Preserve o teste de equivalência antes de medir. Se a função não estiver entre os custos relevantes do serviço real, investigue outra hipótese antes de mudar o projeto.

Consulte também o [guia de coleta de lixo](https://go.dev/doc/gc-guide) e a [documentação de benchmarks](https://pkg.go.dev/testing#hdr-Benchmarks).
