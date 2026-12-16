Uma falha ao abrir um arquivo pode ser devolvida ao chamador. Um acesso fora dos limites de um slice interrompe a execução normal. Entender essa diferença ajuda a escolher onde tratar cada problema.

## Error e panic

O contrato de erro predefinido é pequeno.

```go
type error interface {
	Error() string
}
```

Qualquer tipo com esse método pode explicar uma falha. Uma função que retorna `(valor, error)` permite ao chamador decidir se tenta outra ação, devolve o erro ou apresenta uma mensagem.

Algumas violações das regras de execução provocam **panic**. Exemplos incluem divisão inteira por zero em execução e acesso por ponteiro nulo. Falhas geradas pelo ambiente de execução podem implementar também `runtime.Error`. Enquanto a pilha é desfeita, chamadas `defer` já registradas são executadas. Um `recover` precisa estar em uma função adiada da própria goroutine para interceptar o panic.

## Tamanho e alinhamento

A linguagem garante alguns tamanhos. Eles ajudam na leitura de formatos de dados e na escolha da precisão de um cálculo.

```text
type                                 size in bytes

byte, uint8, int8                     1
uint16, int16                         2
uint32, int32, float32                4
uint64, int64, float64, complex64     8
complex128                           16
```

Uma struct pode ocupar mais espaço que a soma de seus campos. **Alignment** é o alinhamento que restringe onde um valor pode começar na memória. **Padding** é o espaço adicional usado para respeitar esse alinhamento.

```go
package main

import (
    "fmt"
    "unsafe"
)

type Item struct {
    Ativo bool
    ID    int64
}

func main() {
    var x Item
    fmt.Println(unsafe.Sizeof(x))
    fmt.Println(unsafe.Alignof(x))
    fmt.Println(unsafe.Offsetof(x.ID))
}
```

`Sizeof` mostra quantos bytes a variável ocupa. `Alignof` mostra a exigência de alinhamento. `Offsetof` informa a posição inicial do campo em relação à estrutura. O resultado observado depende da arquitetura.

## O limite do pacote unsafe

O pacote expõe operações de baixo nível que deixam algumas garantias do sistema de tipos sob responsabilidade de quem programa. `unsafe.Pointer` permite representar ponteiros sem especificar o tipo do dado. `Add` trabalha com deslocamentos. `Slice` e `String` criam visões sobre memória existente. `SliceData` e `StringData` dão acesso aos dados subjacentes.

Essas operações exigem atenção ao tamanho, à validade do armazenamento e à imutabilidade das strings. Em código comum, slices, conversões e `copy` resolvem a maior parte dos problemas com menos risco de erro.

## Exercício resolvido

`unsafe.Sizeof(s)` mede todos os bytes guardados em um slice? Não. Ele mede o próprio descritor do slice. Para contar os elementos visíveis, use `len(s)`. Mesmo multiplicar o comprimento pelo tamanho do elemento não inclui dados adicionais apontados pelos elementos.
