Uma função pode receber valores, outros tipos de função e até argumentos que representam tipos. Para interpretar uma chamada, separe os colchetes que escolhem tipos dos parênteses que enviam valores.

## Type assertion

Uma **type assertion** consulta o tipo dinâmico guardado em uma interface. Em `x.(int)`, o programa exige que o valor guardado seja um `int`. Uma exigência falsa provoca `panic` na forma com resultado único. A forma com dois resultados permite conferir sem interromper a execução.

```go
var x any = 7
n, ok := x.(int)
fmt.Println(n, ok)
texto, ok := x.(string)
fmt.Println(texto, ok)
```

A primeira chamada imprime 7 e verdadeiro. Na segunda, o texto está vazio e `ok` é falso. Se o tipo solicitado também for uma interface, verifica-se se o valor dinâmico implementa o contrato. Uma assertion não converte o número em texto.

## O que acontece na chamada

Os argumentos são avaliados e atribuídos aos parâmetros da função. Uma cópia de um slice, por exemplo, continua apontando para o mesmo array. Uma função que devolve vários resultados pode alimentar outra chamada quando os tipos e a quantidade correspondem.

```go
func Split(s string, pos int) (string, string) {
	return s[0:pos], s[pos:]
}

func Join(s, t string) string {
	return s + t
}

if Join(Split(value, len(value)/2)) != value {
	log.Panic("test fails")
}
```

`Split` divide a string na posição indicada. Seus dois resultados são exatamente os argumentos necessários para `Join`. O teste compara a reconstrução com a entrada.

## Quantidade variável de argumentos

A função **variadic** usa `...` no último parâmetro. Dentro da função, esse parâmetro funciona como um slice.

```go
func Greeting(prefix string, who ...string)
Greeting("nobody")
Greeting("hello:", "Joe", "Anna", "Eileen")
```

Sem nomes, `who` recebe um slice nulo. Ao passar várias strings, é formado um slice com os argumentos. Quando o chamador já tem um slice, pode expandi-lo.

```go
s := []string{"James", "Jasmine"}
Greeting("goodbye:", s...)
```

Nessa forma, o slice é entregue diretamente. Uma alteração em seus elementos pode aparecer no chamador.

## Instantiation

**Instantiation** é a substituição de parâmetros de tipo por tipos concretos compatíveis com as restrições. Veja o exemplo de `apply`. A primeira linha declara um modelo de função e os exemplos seguintes mostram como especializá-lo.

```go
func apply[S ~[]E, E any](s S, f func(E) E) S { … }

f0 := apply[]                  // illegal: type argument list cannot be empty
f1 := apply[[]int]             // type argument for S explicitly provided, type argument for E inferred
f2 := apply[[]string, string]  // both type arguments explicitly provided

var bytes []byte
r := apply(bytes, func(byte) byte { … })  // both type arguments inferred from the function arguments
```

O exemplo `apply[]` é inválido. Ou se indica pelo menos um argumento de tipo entre colchetes, ou se deixam os colchetes de fora para permitir inferência. Tipos genéricos como `List[int]` precisam de argumentos completos.

## Exercício

Por que `var n any = int64(7)` seguido por `n.(int)` falha? A interface contém `int64`, um tipo diferente. Extraia `v, ok := n.(int64)` e só depois avalie se cabe uma conversão para `int` na arquitetura usada.
