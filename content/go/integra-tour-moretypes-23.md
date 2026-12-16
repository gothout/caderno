Implemente `WordCount`. A função deve devolver um map com a quantidade de ocorrências de cada “palavra” na string `s`. A função `wc.Test` executa uma bateria de testes sobre a função recebida e indica se os testes passaram ou falharam.

Você pode achar útil a função [strings.Fields](https://go.dev/pkg/strings/#Fields).

```go
package main

import (
	"golang.org/x/tour/wc"
)

func WordCount(s string) map[string]int {
	return map[string]int{"x": 1}
}

func main() {
	wc.Test(WordCount)
}
```

<!-- fala: A função WordCount recebe uma string e precisa devolver um map de palavras para contagens inteiras. O esqueleto sempre devolve uma única ocorrência da letra xis. Substitua essa linha pela contagem real. A função main já envia WordCount para os testes do Tour. -->

[Abra a página do exercício no Tour de Go](https://go.dev/tour/moretypes/23) para editar e testar o programa.

## Depois de tentar

O desafio faz parte do aprendizado. Tente resolver o exercício por conta própria antes de consultar a solução a seguir. A equipe do Go revisou este exemplo, e há outras maneiras de resolver o problema.

[Solução de referência em `maps.go`](https://github.com/golang/website/blob/ab22a67e6e471ae7f2d6dbbf77eb336788cb9673/_content/tour/solutions/maps.go)

```go
// Copyright 2012 The Go Authors.  All rights reserved.
// Use of this source code is governed by a BSD-style
// license that can be found in the LICENSE file.

package main

import (
	"strings"

	"golang.org/x/tour/wc"
)

func WordCount(s string) map[string]int {
	m := make(map[string]int)
	for _, f := range strings.Fields(s) {
		m[f]++
	}
	return m
}

func main() {
	wc.Test(WordCount)
}
```

<!-- fala: A solução cria o map com make. A função Fields do pacote strings separa o texto em palavras usando os espaços em branco. Para cada palavra, o laço aumenta em um a contagem da chave correspondente. Uma palavra nova começa com o valor zero. No fim, a função devolve o map preenchido e os testes conferem os resultados. -->
