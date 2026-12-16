Uma declaração associa um nome a uma variável, função, tipo ou constante. Considere uma biblioteca que calcula o menor valor de uma coleção. Vamos separar os nomes que representam dados dos nomes que representam tipos.

## Parâmetros e restrições

```go
func min[T ~int|~float64](x, y T) T {
	if x < y {
		return x
	}
	return y
}
```

O trecho da especificação usa `T` como **type parameter**, um parâmetro que representa um tipo. O trecho `~int | ~float64` restringe quais tipos podem ocupar seu lugar. Dentro da função, a operação `<` é válida para todas as opções permitidas.

O exemplo define seu próprio `min` para ilustrar generics. Em aplicações atuais, o `min` predefinido já resolve esse caso. Para uma chave de map, a restrição comum é `comparable`. Se o programa apenas guarda um valor, `any` pode ser suficiente.

## Var e declaração curta

```go
var titulo string
var paginas = 10
aula, minutos := "Go", 25
aula, concluida := "Vue", false
```

As duas últimas linhas são válidas dentro de uma função. A segunda declaração curta reaproveita `aula` porque ela já está no mesmo bloco e acrescenta `concluida`. Pelo menos um nome diferente de `_` precisa ser novo. Um nome reaproveitado mantém seu tipo.

A forma `var` também pode aparecer no nível do pacote. Se você omitir o valor inicial, forneça o tipo para que o compilador escolha o zero value correto.

## Métodos e receiver

O **receiver** é o parâmetro especial que aparece antes do nome do método. Ele identifica o tipo ao qual o método pertence.

```go
type Pair[A, B any] struct {
	a A
	b B
}

func (p Pair[A, B]) Swap() Pair[B, A]  { … }  // receiver declares A, B
func (p Pair[First, _]) First() First  { … }  // receiver declares First, corresponds to A in Pair
```

No tipo genérico `Pair`, os nomes entre colchetes no receiver representam os parâmetros de tipo dessa instância. O método pode usar esses nomes em seus argumentos e resultados.

O Go 1.27 também admite parâmetros de tipo próprios do método em tipos concretos. Observe como `E` vem da lista e `F` vem do método.

```go
type List[E any] []E

// Apply returns the list obtained from applying f to each element of l.
func (l List[E]) Apply[F any](f func(E) F) List[F] {
	r := make(List[F], len(l))
	for i, x := range l {
		r[i] = f(x)
	}
	return r
}
```

Esse trecho transforma uma lista de elementos `E` em outra de elementos `F`. Uma versão anterior do compilador pode rejeitar a declaração. Em um projeto que exija Go anterior a 1.27, escreva uma função livre com os dois parâmetros de tipo.

## Exercício

Uma variável `paginas` já existe no bloco. A linha `paginas, _ := ler()` pode reaproveitá-la? Não. O identificador descartado não conta como nome novo. Se os tipos forem compatíveis e o valor de erro puder ser descartado conscientemente, use `=`. Em código de aplicação, normalmente vale capturar e tratar esse erro.
