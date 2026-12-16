O programa do tutorial soma valores de um **map**, uma coleção em que cada chave identifica um valor. Uma coleção contém inteiros de 64 bits. A outra contém números de ponto flutuante. O que muda na soma quando trocamos o tipo desses valores?

## Comece com duas funções

Crie a pasta `generics`, entre nela e execute `go mod init example/generics`. Em `main.go`, comece com `package main` e `import "fmt"`, cada um em sua linha. Acrescente as duas funções.

```go
// SumInts adds together the values of m.
func SumInts(m map[string]int64) int64 {
	var s int64
	for _, v := range m {
		s += v
	}
	return s
}

// SumFloats adds together the values of m.
func SumFloats(m map[string]float64) float64 {
	var s float64
	for _, v := range m {
		s += v
	}
	return s
}
```

O corpo é igual. Até o valor inicial de `s` segue a mesma regra em ambas as versões. A declaração `var` inicializa o acumulador com o zero do tipo escolhido. O `range` percorre as entradas e `_` descarta a chave. Acrescente a função principal.

```go
func main() {
	// Initialize a map for the integer values
	ints := map[string]int64{
		"first":  34,
		"second": 12,
	}

	// Initialize a map for the float values
	floats := map[string]float64{
		"first":  35.98,
		"second": 26.99,
	}

	fmt.Printf("Non-Generic Sums: %v and %v\n",
		SumInts(ints),
		SumFloats(floats))
}
```

Execute `go run .`. Os pares `34 + 12` e `35.98 + 26.99` produzem `46` e `62.97` na saída. Mantenha esses resultados como referência para conferir as próximas mudanças.

## Escreva o algoritmo uma vez

**Generics** permitem que uma função receba tipos como parâmetros. Veja o papel dos colchetes antes da lista de argumentos da função.

```go
// SumIntsOrFloats sums the values of map m. It supports both int64 and float64
// as types for map values.
func SumIntsOrFloats[K comparable, V int64 | float64](m map[K]V) V {
    var s V
    for _, v := range m {
        s += v
    }
    return s
}
```

- `K` identifica o tipo de cada chave. A regra `comparable` exige que seja possível comparar as chaves por igualdade. O próprio `map` depende disso.
- `V` identifica o tipo de cada valor. A barra vertical em `int64 | float64` admite uma das duas opções. Ambas permitem a operação `+`.
- `map[K]V` conecta esses parâmetros ao argumento da função. Se o valor de cada entrada for `int64`, a soma também será `int64`.

Uma **constraint** descreve quais tipos podem ocupar uma posição. Tente usar `any` em lugar de `int64 | float64`. O compilador rejeita a soma porque `any` admitiria, por exemplo, um `bool`. Restaure o código antes de continuar.

## Informe os tipos ou deixe o compilador deduzir

Ao escrever `SumIntsOrFloats[string, int64](ints)`, você escolhe os dois tipos de forma explícita. Como o argumento `ints` já é um `map[string]int64`, o compilador consegue descobrir as duas escolhas a partir dele. Podemos escrever apenas `SumIntsOrFloats(ints)`. Esse processo se chama **type inference**.

Para reutilizar a mesma constraint em várias funções, dê a ela o nome `Number`. A interface que contém uma lista de tipos serve para restringir parâmetros de tipo. Não podemos declarar uma variável comum como `var n Number` nesse caso.

## Programa completo para conferir

Substitua o arquivo por esta versão do tutorial e rode `go run .` novamente.

```go
package main

import "fmt"

type Number interface {
	int64 | float64
}

func main() {
	// Initialize a map for the integer values
	ints := map[string]int64{
		"first": 34,
		"second": 12,
	}

	// Initialize a map for the float values
	floats := map[string]float64{
		"first": 35.98,
		"second": 26.99,
	}

	fmt.Printf("Non-Generic Sums: %v and %v\n",
		SumInts(ints),
		SumFloats(floats))

	fmt.Printf("Generic Sums: %v and %v\n",
		SumIntsOrFloats[string, int64](ints),
		SumIntsOrFloats[string, float64](floats))

	fmt.Printf("Generic Sums, type parameters inferred: %v and %v\n",
		SumIntsOrFloats(ints),
		SumIntsOrFloats(floats))

	fmt.Printf("Generic Sums with Constraint: %v and %v\n",
		SumNumbers(ints),
		SumNumbers(floats))
}

// SumInts adds together the values of m.
func SumInts(m map[string]int64) int64 {
	var s int64
	for _, v := range m {
		s += v
	}
	return s
}

// SumFloats adds together the values of m.
func SumFloats(m map[string]float64) float64 {
	var s float64
	for _, v := range m {
		s += v
	}
	return s
}

// SumIntsOrFloats sums the values of map m. It supports both floats and integers
// as map values.
func SumIntsOrFloats[K comparable, V int64 | float64](m map[K]V) V {
	var s V
	for _, v := range m {
		s += v
	}
	return s
}

// SumNumbers sums the values of map m. It supports both integers
// and floats as map values.
func SumNumbers[K comparable, V Number](m map[K]V) V {
	var s V
	for _, v := range m {
		s += v
	}
	return s
}
```

```text
$ go run .
Non-Generic Sums: 46 and 62.97
Generic Sums: 46 and 62.97
Generic Sums, type parameters inferred: 46 and 62.97
Generic Sums with Constraint: 46 and 62.97
```

O programa compara quatro formas de chegar ao mesmo resultado. A função `SumNumbers` preserva o tipo dos valores e permite que outra função use `Number` sem repetir a lista de tipos.

## Exercício resolvido

Considere `type Minutos int64`. Por que `SumNumbers(map[string]Minutos{"Go": 25})` seria rejeitada? `Minutos` é um tipo definido por você. A lista atual admite exatamente `int64` e `float64`. Se quiser aceitar também tipos definidos sobre esses tipos básicos, use `~`.

```go
type Number interface {
    ~int64 | ~float64
}
```

Troque a declaração antiga pela nova. Declare `type Minutos int64` e, dentro de `main`, imprima `fmt.Printf("%T\n", SumNumbers(map[string]Minutos{"Go": 25}))`. A saída `main.Minutos` mostra que a função preservou inclusive o tipo criado no programa.
