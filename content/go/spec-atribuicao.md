Uma atribuição pode fazer várias mudanças na mesma linha. Para entendê-la, imagine duas etapas. Primeiro, o programa descobre os destinos e calcula os valores. Depois, executa as gravações da esquerda para a direita.

## Troca e atualização

```go
a, b := 10, 20
a, b = b, a
fmt.Println(a, b)
```

Os dois valores antigos foram lidos antes da primeira escrita. Por isso o resultado é 20 e 10.

O manual explora o mesmo mecanismo com índices. As linhas que provocam `panic` são exemplos independentes.

```go
a, b = b, a  // exchange a and b

x := []int{1, 2, 3}
i := 0
i, x[i] = 1, 2  // set i = 1, x[0] = 2

i = 0
x[i], i = 2, 1  // set x[0] = 2, i = 1

x[0], x[0] = 1, 2  // set x[0] = 1, then x[0] = 2 (so x[0] == 2 at end)

x[1], x[3] = 4, 5  // set x[1] = 4, then panic setting x[3] = 5.

type Point struct { x, y int }
var p *Point
x[2], p.x = 6, 7  // set x[2] = 6, then panic setting p.x = 7

i = 2
x = []int{3, 5, 7}
for i, x[i] = range x {  // set i, x[2] = 0, x[0]
	break
}
// after this loop, i == 0 and x is []int{3, 5, 3}
```

Na primeira atribuição envolvendo `i` e `x[i]`, a posição escolhida foi calculada quando `i` ainda valia zero. Mudar `i` durante a escrita não desloca o destino que já tinha sido preparado.

Quando um erro acontece na segunda escrita, a primeira pode ter ocorrido. Atribuição múltipla não oferece a garantia de uma transação de banco de dados.

## Statements e expressões

Um **statement** é uma instrução que realiza uma ação. Uma expressão calcula um valor. `x++` e `x--` são instruções isoladas. Usar `y := x++` seria inválido porque o incremento não produz um resultado para atribuir.

```text
IncDec statement    Assignment
x++                 x += 1
x--                 x -= 1
```

Uma chamada que produz efeitos pode aparecer como instrução. Uma leitura de channel também. Algumas funções predefinidas que apenas calculam um resultado, como `len`, exigem que esse resultado seja utilizado.

```go
ch <- 3
valor := <-ch
_ = valor
```

Esse trecho supõe um channel com espaço no buffer ou uma tarefa correspondente. Sem um receptor, a primeira linha pode bloquear antes de a segunda ser alcançada.

## Instruções vazias, rótulos e término

Uma instrução vazia não realiza ação. Um label dá nome a uma posição dentro do fluxo de uma função. Ele pode servir de destino para desvios permitidos.

Uma função com resultados deve ter um caminho de término reconhecido pelo compilador em seu fim. Um `return` atende à regra. Um `if` com `else` também pode atender quando os dois lados terminam. Um laço sem condição e sem `break` que o abandone é outro caso.

## Exercício

Ao executar `x, x = 1, 2`, quanto vale `x` no fim? Dois. Os destinos são iguais e a escrita da direita acontece por último. Para tornar a intenção clara, prefira escrever diretamente `x = 2`.
