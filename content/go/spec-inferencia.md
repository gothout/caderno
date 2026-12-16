Quando uma função genérica recebe um slice de inteiros, muitas vezes o compilador descobre sozinho quais tipos colocar entre colchetes. Esse processo é chamado de **type inference**. Ele combina pistas fornecidas pelos argumentos, pelo contexto e pelas restrições.

## Uma função que remove repetições

A referência usa o exemplo `dedup`, que devolve uma cópia sem elementos duplicados.

```go
// dedup returns a copy of the argument slice with any duplicate entries removed.
func dedup[S ~[]E, E comparable](S) S { … }

type Slice []int
var s Slice
s = dedup(s)   // same as s = dedup[Slice, int](s)
```

Há dois parâmetros de tipo. `S` representa o tipo do slice inteiro. `E` representa o elemento. A restrição `~[]E` permite um slice comum ou um tipo definido com essa base. `comparable` exige que seja possível comparar as chaves usadas para registrar o que já apareceu.

Quando o programa passa `s`, a primeira pista determina `S = Slice`. A definição de `Slice` mostra que o tipo do elemento é `int`. A segunda pista determina `E = int`. O retorno continua sendo `Slice` e preserva os métodos que possam existir nesse tipo.

## Unification

**Unification** é a comparação de duas estruturas de tipos para descobrir quais substituições deixam as partes compatíveis. O manual escreve uma comparação entre dois arrays desta forma.

```text
	[10]struct{ elem P, list []P } ≡A [10]struct{ elem string; list []string }
```

Compare de fora para dentro. Os dois arrays têm comprimento dez. Cada elemento possui campos equivalentes. O primeiro campo associa `P` a `string`. O segundo exige que `[]P` corresponda a `[]string`. A associação encontrada anteriormente também resolve essa exigência.

Se o segundo campo do lado direito fosse `[]int`, as pistas entrariam em conflito. O compilador não pode escolher dois tipos diferentes para a mesma ocorrência de `P`.

## Constantes e restrições

Na inferência, argumentos já tipados dão pistas antes das constantes sem tipo. Em uma chamada como `menor(int64(7), 2)`, o primeiro argumento pode definir `int64`. A constante 2 cabe nesse tipo. Uma constante fracionária como 2,5 já não caberia.

Quando as pistas disponíveis acabam, o compilador verifica se encontrou todos os argumentos e se eles satisfazem as restrições. A resolução precisa terminar sem depender de uma substituição circular.

## Exercício resolvido

```go
func vazio[T any]() []T {
    return nil
}
```

Por que `itens := vazio()` falha? Não há argumento de entrada que revele `T`. Para criar um slice nulo de strings, escreva `itens := vazio[string]()`. Agora o compilador sabe qual versão da função precisa usar.
