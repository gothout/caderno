Um *type switch* permite fazer uma sequência de type assertions.

Ele se parece com o `switch` comum. A diferença é que, no type switch, cada caso indica um tipo. O Go compara esses tipos com o tipo do valor armazenado na interface.

```go
switch v := i.(type) {
case T:
    // here v has type T
case S:
    // here v has type S
default:
    // no match; here v has the same type as i
}
```

<!-- fala: O switch declara vê a partir de i ponto type entre parênteses. No primeiro case, vê tem o tipo tê. No segundo, tem o tipo ésse. Se nenhum caso corresponder, o bloco default recebe vê com o mesmo tipo de i. -->

A declaração do type switch tem a mesma sintaxe de uma type assertion `i.(T)`, com a palavra-chave `type` no lugar do tipo específico `T`.

O `switch` acima verifica se o valor de interface `i` guarda um valor do tipo `T` ou `S`. Nos casos `T` e `S`, a variável `v` terá, respectivamente, o tipo `T` ou `S` e guardará o valor contido em `i`. No caso `default`, quando nenhum tipo corresponde, `v` fica com o mesmo tipo de interface e o mesmo valor de `i`.

```go
package main

import "fmt"

func do(i interface{}) {
	switch v := i.(type) {
	case int:
		fmt.Printf("Twice %v is %v\n", v, v*2)
	case string:
		fmt.Printf("%q is %v bytes long\n", v, len(v))
	default:
		fmt.Printf("I don't know about type %T!\n", v)
	}
}

func main() {
	do(21)
	do("hello")
	do(true)
}
```

<!-- fala: A função do recebe uma interface vazia. Se o valor for inteiro, mostra o dobro. Com vinte e um, dá quarenta e dois. Se for string, informa o comprimento em bytes. A palavra hello tem cinco bytes. O valor verdadeiro cai no caso padrão, que informa que o programa não conhece o tipo bool. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
