Implemente `Pic`. A função deve devolver um slice de comprimento `dy`. Cada elemento dele deve ser um slice com `dx` inteiros de 8 bits sem sinal. Ao executar o programa, você verá sua imagem. O programa interpreta os números como tons de cinza, ou melhor, de azul.

Você escolhe a imagem. Algumas funções interessantes para experimentar são `(x+y)/2`, `x*y` e `x^y`.

Use um laço para alocar cada `[]uint8` dentro de `[][]uint8`.

Para converter um valor de um tipo para o outro, use `uint8(intValue)`.

```go
package main

import "golang.org/x/tour/pic"

func Pic(dx, dy int) [][]uint8 {
}

func main() {
	pic.Show(Pic)
}
```

<!-- fala: A função Pic recebe a largura e a altura e deve devolver um slice de slices de inteiros sem sinal de oito bits. O corpo ainda está vazio. A função main passa Pic ao pacote de imagens do Tour, que chama sua função e apresenta o desenho. Teste a média das coordenadas, o produto ou a operação de ou exclusivo entre elas. -->

[Abra a página do exercício no Tour de Go](https://go.dev/tour/moretypes/18) para editar e testar o programa.

## Depois de tentar

O desafio faz parte do aprendizado. Tente resolver o exercício por conta própria antes de consultar a solução a seguir. A equipe do Go revisou este exemplo, e há outras maneiras de resolver o problema.

[Solução de referência em `slices.go`](https://github.com/golang/website/blob/ab22a67e6e471ae7f2d6dbbf77eb336788cb9673/_content/tour/solutions/slices.go)

```go
// Copyright 2012 The Go Authors.  All rights reserved.
// Use of this source code is governed by a BSD-style
// license that can be found in the LICENSE file.

package main

import "golang.org/x/tour/pic"

func Pic(dx, dy int) [][]uint8 {
	p := make([][]uint8, dy)
	for i := range p {
		p[i] = make([]uint8, dx)
	}

	for y, row := range p {
		for x := range row {
			row[x] = uint8(x * y)
		}
	}

	return p
}

func main() {
	pic.Show(Pic)
}
```

<!-- fala: A solução cria primeiro um slice com uma posição por linha da imagem. Um laço aloca cada linha com a largura pedida. Em seguida, dois laços percorrem as linhas e as colunas. Cada pixel recebe o produto das coordenadas convertido para oito bits sem sinal. A função devolve o conjunto de linhas e o Tour exibe o padrão de tons de azul. -->
