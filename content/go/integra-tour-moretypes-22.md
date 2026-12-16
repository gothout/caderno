Para inserir ou atualizar um elemento no map `m`, faça uma atribuição.

```go
m[key] = elem
```

<!-- fala: Use a chave como índice do map e atribua a ela o valor do elemento. -->

Para recuperar um elemento, consulte a chave.

```go
elem = m[key]
```

<!-- fala: O valor associado à chave no map é atribuído à variável do elemento. -->

Para excluir um elemento, use `delete`.

```go
delete(m, key)
```

<!-- fala: A função delete recebe o map e, em seguida, a chave a excluir. -->

Para testar se uma chave está presente, faça uma atribuição com dois valores.

```go
elem, ok = m[key]
```

<!-- fala: A consulta produz o elemento e um segundo resultado, chamado ok. -->

Se `key` estiver em `m`, `ok` será `true`. Se estiver ausente, `ok` será `false`.

Quando a chave não existe, `elem` recebe o valor zero do tipo de elemento do map.

**Observação.** Se `elem` ou `ok` ainda não tiverem sido declarados, você pode usar a forma curta de declaração.

```go
elem, ok := m[key]
```

<!-- fala: Na forma curta, escreva as duas variáveis antes dos dois-pontos e do sinal de igual. A consulta à chave vem em seguida. -->

```go
package main

import "fmt"

func main() {
	m := make(map[string]int)

	m["Answer"] = 42
	fmt.Println("The value:", m["Answer"])

	m["Answer"] = 48
	fmt.Println("The value:", m["Answer"])

	delete(m, "Answer")
	fmt.Println("The value:", m["Answer"])

	v, ok := m["Answer"]
	fmt.Println("The value:", v, "Present?", ok)
}
```

<!-- fala: O programa cria um map de strings para inteiros. Primeiro guarda quarenta e dois na chave Answer, depois substitui por quarenta e oito. Cada consulta mostra o valor gravado. Depois de delete, uma leitura simples devolve zero. Ao pedir os dois resultados, vemos zero e falso. Agora sabemos que a chave está ausente. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
