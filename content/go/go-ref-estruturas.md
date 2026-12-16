Uma lista de revisões cresce enquanto você estuda. Uma aula precisa ser revista em quinze minutos, outra em cinco e outra em vinte. Depois entra uma revisão em dois minutos. Uma **priority queue** guarda os itens de acordo com uma prioridade e permite consultar o próximo sem ordenar a coleção inteira.

## Implemente a fila de revisão

[container/heap](https://pkg.go.dev/container/heap@go1.27.4) organiza dados de um tipo que você fornece. Neste exemplo, um valor menor tem prioridade maior. O termo heap aqui descreve uma estrutura de dados. A [aula do garbage collector](go-ref-gc.md) usa a mesma palavra para uma região de memória.

```go
package main

import (
    "container/heap"
    "fmt"
)

type Prazos []int

func (p Prazos) Len() int           { return len(p) }
func (p Prazos) Less(i, j int) bool { return p[i] < p[j] }
func (p Prazos) Swap(i, j int)      { p[i], p[j] = p[j], p[i] }
func (p *Prazos) Push(v any)        { *p = append(*p, v.(int)) }
func (p *Prazos) Pop() any {
    a := *p
    n := len(a)
    *p = a[:n-1]
    return a[n-1]
}

func main() {
    p := Prazos{15, 5, 20}
    heap.Init(&p)
    heap.Push(&p, 2)
    for p.Len() > 0 {
        fmt.Println(heap.Pop(&p))
    }
}
```

O resultado é dois, cinco, quinze e vinte. O método `Pop` do seu tipo retira o último elemento. A função pública `heap.Pop` cuida de colocar o próximo item correto nessa posição antes de chamar o método. É por isso que o programa usa `heap.Pop(&p)`. Se a prioridade de um item mudar e você souber o índice atual, `heap.Fix` restaura a organização.

## Quando escolher outra estrutura

[container/list](https://pkg.go.dev/container/list@go1.27.4) fornece uma lista duplamente ligada. `PushBack` devolve um `Element`. Com ele você pode usar `MoveToFront` ou `Remove` sem procurar o item de novo. Isso é útil para manter uma ordem de uso recente quando um map já associa cada chave ao seu elemento.

[container/ring](https://pkg.go.dev/container/ring@go1.27.4) forma uma sequência circular. `ring.New(3)` cria três posições ligadas. Guarde um valor em `r.Value`, avance com `r = r.Next()` e repita. Ao chegar à quarta gravação, a primeira posição será reutilizada.

## Exercício resolvido

Como priorizar o maior valor? Troque a comparação de `Less` por `p[i] > p[j]`. O programa passa a retirar vinte primeiro. Para ter uma ordem previsível com tarefas empatadas, acrescente um segundo critério, como a ordem de cadastro.
