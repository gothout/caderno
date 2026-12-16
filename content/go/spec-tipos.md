Um tipo delimita quais valores uma expressão pode representar e que operações o compilador permite. Para decidir o tipo de um dado, pense no que a aplicação vai fazer com ele. Uma quantidade de páginas admite soma. Um código postal pode começar com zero e costuma funcionar melhor como string.

## Números, texto e decisões

`bool` admite `true` ou `false`. Os inteiros têm famílias com sinal, como `int8` e `int64`, e sem sinal, como `uint8` e `uint64`. O tamanho de `int` e `uint` depende da arquitetura. `uintptr` é um inteiro capaz de guardar os bits de um endereço e não mantém um objeto vivo.

`byte` é outro nome para `uint8`. `rune` é outro nome para `int32`. `float32` e `float64` representam números de ponto flutuante. `complex64` e `complex128` combinam duas partes, real e imaginária.

Uma string é imutável e pode conter bytes que não formam texto UTF-8 válido. `len` mede bytes. `s[i]` devolve um byte, enquanto `range` sobre uma string decodifica runes.

## Array e slice

Um **array** tem comprimento fixo que faz parte do tipo. `[3]int` e `[4]int` são tipos diferentes. Um **slice** descreve uma região de um array e carrega o comprimento atual e a capacidade disponível.

O manual apresenta duas maneiras de obter um slice com 50 elementos e espaço para 100.

```go
make([]int, 50, 100)
new([100]int)[0:50]
```

`make` cria o slice já inicializado. A outra forma cria um ponteiro para o array inteiro e escolhe os cinquenta primeiros elementos. Um slice com valor `nil` tem comprimento e capacidade zero. Um slice inicializado pode estar vazio e ainda assim ser diferente de `nil`.

## Struct e pointer

Uma **struct** reúne campos com nome e tipo. Um **pointer** é um valor que se refere ao endereço de outro valor. No código do manual, `A` aponta para um slice de inteiros.

```go
// An empty struct.
struct {}

// A struct with 6 fields.
struct {
	x, y int
	u float32
	_ float32  // padding
	A *[]int
	F func()
}
```

O campo `_` reserva espaço sem oferecer um nome utilizável. Um campo pode incluir uma **tag**, texto adicional que bibliotecas como `encoding/json` interpretam. Um campo incorporado pode disponibilizar campos e métodos por promoção.

Uma estrutura não pode conter diretamente uma cópia infinita de si mesma. Uma lista encadeada resolve o problema usando um ponteiro.

```go
type No struct {
    Valor int
    Proximo *No
}
```

## Funções como valores

Uma **signature** é a assinatura que especifica os tipos dos parâmetros e dos retornos. O último parâmetro pode aceitar quantidade variável de argumentos usando `...`.

```go
func()
func(x int) int
func(a, _ int, z float32) bool
func(a, b int, z float32) (bool)
func(prefix string, values ...int)
func(a, b int, z float64, opt ...interface{}) (success bool)
func(int, int, float64) (float64, *[]int)
func(n int) func(p *T)
```

Uma variável do tipo função sem valor atribuído é `nil`. Chamar uma função nula causa `panic`, a interrupção anormal do fluxo de execução.

## Pratique

Um relatório sempre guarda os sete dias da semana. Um histórico pode ter qualquer número de semanas. Que tipos usar? Uma semana cabe em `[7]int` e o histórico em `[][7]int`. A parte externa cresce, a interna mantém a quantidade de dias.
