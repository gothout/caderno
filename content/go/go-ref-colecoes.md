Uma tela mostra a quantidade de minutos de cada linguagem. Você recebeu um map, mas precisa sempre mostrar primeiro a linguagem com maior duração. Em caso de empate, o nome em ordem alfabética deve decidir. Vamos construir essa regra passo a passo.

## Colete e ordene

```go
package main

import (
    "cmp"
    "fmt"
    "maps"
    "slices"
)

func main() {
    tempo := map[string]int{"Vue": 20, "Go": 30, "HTML": 20}
    nomes := slices.Collect(maps.Keys(tempo))
    slices.SortFunc(nomes, func(a, b string) int {
        return cmp.Or(
            cmp.Compare(tempo[b], tempo[a]),
            cmp.Compare(a, b),
        )
    })
    for _, nome := range nomes {
        fmt.Println(nome, tempo[nome])
    }
}
```

[maps](https://pkg.go.dev/maps@go1.27.4) fornece `Keys`, que devolve um iterador sobre as chaves. [slices](https://pkg.go.dev/slices@go1.27.4) transforma essa sequência em um slice com `Collect`. A chamada `SortFunc` modifica esse slice, deixando o map original intacto. O resultado é Go, HTML e Vue.

O comparador deve devolver um número negativo quando o primeiro item vem antes do segundo, zero para empate e um positivo no caso contrário. Em [cmp](https://pkg.go.dev/cmp@go1.27.4), `Compare` respeita essa convenção. Inverter `a` e `b` no primeiro critério coloca as maiores durações primeiro. `Or` escolhe o primeiro valor diferente do zero. Todos os argumentos da chamada são avaliados, inclusive o segundo critério.

## Sequências e coleções

[iter](https://pkg.go.dev/iter@go1.27.4) define `Seq` e `Seq2` para produzir, respectivamente, um ou dois valores por passo de `range`. Uma sequência chama a função `yield` para entregar o próximo resultado e precisa parar quando ela devolve `false`. Se usar `iter.Pull` para buscar itens manualmente, chame `stop` quando interromper o consumo antes do final.

[sort](https://pkg.go.dev/sort@go1.27.4) reúne algoritmos de ordenação e busca. O contrato `sort.Interface` pede `Len`, `Less` e `Swap`. Para um slice tipado moderno, `slices.Sort` e `slices.BinarySearch` cobrem muitos casos. Para pesquisar por nome, a ordenação deve ser por nome. Nosso ranking está organizado primeiro por duração.

[unique](https://pkg.go.dev/unique@go1.27.4) permite obter um `Handle` comparável para valores repetidos com `unique.Make`. Pode ser útil quando o mesmo valor grande aparece em muitas estruturas. O método `Value` recupera o objeto representado pelo handle. Para um pequeno conjunto de nomes, o próprio map costuma bastar.

## Exercício resolvido

Como obter apenas a lista alfabética? Use `nomes := slices.Sorted(maps.Keys(tempo))`. Compare com `slices.Clone(nomes)` antes de alterar a lista. O clone copia os elementos do slice, mas referências contidas dentro de elementos compostos ainda podem apontar aos mesmos dados.
