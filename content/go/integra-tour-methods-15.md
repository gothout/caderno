Uma *type assertion* dá acesso ao valor concreto guardado em uma interface.

```go
t := i.(T)
```

<!-- fala: A variável tê minúscula recebe o resultado da expressão i ponto, abre parênteses, tê maiúsculo, fecha parênteses. -->

Essa instrução afirma que o valor de interface `i` contém um valor concreto do tipo `T` e atribui esse valor à variável `t`.

Se `i` não contiver um `T`, a instrução provocará um *panic*.

Para **testar** se a interface contém determinado tipo, você pode pedir dois resultados à type assertion. O primeiro é o valor concreto e o segundo é um booleano que informa se a verificação deu certo.

```go
t, ok := i.(T)
```

<!-- fala: Agora a declaração recebe dois resultados. O primeiro vai para tê e o segundo vai para ok. -->

Se `i` contiver um `T`, `t` receberá o valor concreto e `ok` será verdadeiro.

Caso contrário, `ok` será falso, `t` receberá o valor zero do tipo `T` e não haverá panic.

Repare como essa sintaxe se parece com a de uma consulta a um map.

```go
package main

import "fmt"

func main() {
	var i interface{} = "hello"

	s := i.(string)
	fmt.Println(s)

	s, ok := i.(string)
	fmt.Println(s, ok)

	f, ok := i.(float64)
	fmt.Println(f, ok)

	f = i.(float64) // panic
	fmt.Println(f)
}
```

<!-- fala: A interface começa com a string hello. A primeira verificação pede uma string e obtém hello. A segunda pede também o indicador de sucesso e exibe hello e verdadeiro. Ao pedir um float de sessenta e quatro bits com dois resultados, obtemos zero e falso. A última linha tenta recuperar o mesmo tipo sem o segundo resultado. O programa entra em panic antes de chegar à impressão final. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
