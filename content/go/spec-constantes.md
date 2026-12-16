Ao escrever `const hora = 60`, você informa um valor que o compilador conhece antes de o programa começar. Ao escrever `var minutos = 60`, você cria uma variável cujo conteúdo pode mudar durante a execução.

## Constantes tipadas e sem tipo fixado

Uma **untyped constant** ainda pode assumir um tipo de acordo com o lugar onde será usada. Uma **typed constant** já tem tipo definido.

```go
const limite = 120
const segundos int64 = 60

var pequeno uint8 = limite
var duracao int64 = limite * segundos
```

Na primeira atribuição, o número cabe em `uint8`. Na segunda, `limite` participa de uma operação com `int64` e o resultado é 7200. Se o limite fosse 300, a primeira atribuição falharia durante a compilação.

Há constantes booleanas, inteiras, de rune, de ponto flutuante, complexas e de string. O compilador avalia expressões constantes com precisão maior que a exigida pelos tipos comuns, dentro dos limites previstos para a implementação. Isso possibilita uma conta intermediária grande.

```go
const Huge = 1 << 100         // Huge == 1267650600228229401496703205376  (untyped integer constant)
const Four int8 = Huge >> 98  // Four == 4                                (type int8)
```

Um valor só pode entrar em uma variável se couber no tipo de destino. Quando não há outro tipo indicado, uma constante inteira normalmente dá origem a `int`, uma decimal a `float64` e uma constante de rune a `rune`.

## O que uma variável guarda

Uma variável é um local de armazenamento com tipo definido. O **zero value** é o valor que o Go fornece quando não há inicialização explícita. Para inteiros ele é zero, para strings é a string vazia e para ponteiros é `nil`.

No exemplo oficial, considere que `T` é um tipo já declarado.

```go
var x interface{}  // x is nil and has static type interface{}
var v *T           // v has value nil, static type *T
x = 42             // x has value 42 and dynamic type int
x = v              // x has value (*T)(nil) and dynamic type *T
```

O tipo estático de `x` permanece `interface{}`. Seu tipo dinâmico passa de ausente para `int` e depois para `*T`. Na última linha, `x` contém um ponteiro nulo com tipo conhecido. Comparar a própria interface com `nil` resulta em falso.

## Exercício

`const metade = 1 / 2` e `const outra = 1.0 / 2` representam o mesmo valor? A primeira expressão usa divisão inteira e vale zero. A segunda envolve ponto flutuante e vale 0,5. Essa decisão acontece antes de qualquer atribuição posterior.
