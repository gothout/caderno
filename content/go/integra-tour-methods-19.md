Em programas Go, os valores do tipo `error` representam situações de erro.

O tipo `error` é uma interface embutida na linguagem e se parece com `fmt.Stringer`.

```go
type error interface {
    Error() string
}
```

<!-- fala: A interface error exige um método chamado Error, com a inicial maiúscula, que devolve uma string. -->

Assim como acontece com `fmt.Stringer`, o pacote `fmt` procura a interface `error` ao imprimir valores.

É comum que funções devolvam um valor do tipo `error`. O código que chama a função deve tratar os erros verificando se o valor devolvido é igual a `nil`.

```go
i, err := strconv.Atoi("42")
if err != nil {
    fmt.Printf("couldn't convert number: %v\n", err)
    return
}
fmt.Println("Converted integer:", i)
```

<!-- fala: A função Atoi do pacote strconv tenta converter o texto quarenta e dois em um inteiro. Se houver erro, o programa imprime uma mensagem com o erro e retorna. Caso dê certo, mostra o inteiro convertido, que vale quarenta e dois. -->

Um `error` igual a `nil` indica sucesso. Um `error` diferente de `nil` indica falha.

```go
package main

import (
	"fmt"
	"time"
)

type MyError struct {
	When time.Time
	What string
}

func (e *MyError) Error() string {
	return fmt.Sprintf("at %v, %s",
		e.When, e.What)
}

func run() error {
	return &MyError{
		time.Now(),
		"it didn't work",
	}
}

func main() {
	if err := run(); err != nil {
		fmt.Println(err)
	}
}
```

<!-- fala: A struct MyError guarda a hora e uma descrição do problema. O método Error formata os dois campos em uma mensagem. A função run cria um ponteiro para um erro com a hora atual e a frase em inglês, não funcionou. Em main, o teste detecta que o erro é diferente de nil. Println chama o método Error e exibe a mensagem com o horário. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
