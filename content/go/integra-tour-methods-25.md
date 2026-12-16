Lembra do [gerador de imagens](https://go.dev/tour/moretypes/18) que você escreveu antes? Vamos fazer outro. Desta vez, o resultado será uma implementação de `image.Image` no lugar do slice de dados.

Defina seu próprio tipo `Image`, implemente [os métodos necessários](https://go.dev/pkg/image/#Image) e chame `pic.ShowImage`.

O método `Bounds` deve devolver um `image.Rectangle`, como `image.Rect(0, 0, w, h)`.

O método `ColorModel` deve devolver `color.RGBAModel`.

O método `At` deve devolver uma cor. O valor `v` usado no gerador de imagens anterior corresponde a `color.RGBA{v, v, 255, 255}` neste exercício.

```go
package main

import "golang.org/x/tour/pic"

type Image struct{}

func main() {
	m := Image{}
	pic.ShowImage(m)
}
```

<!-- fala: O programa começa com o tipo Image definido como uma struct vazia. Em main, ele cria uma instância e a envia a ShowImage. Acrescente os métodos exigidos. Na cor de cada pixel, repita o valor calculado nos canais vermelho e verde e use duzentos e cinquenta e cinco para azul e para o canal alfa. -->

[Abra a página do exercício no Tour de Go](https://go.dev/tour/methods/25) para editar e testar o programa.

## Depois de tentar

O desafio faz parte do aprendizado. Tente resolver o exercício por conta própria antes de consultar a solução a seguir. A equipe do Go revisou este exemplo, e há outras maneiras de resolver o problema.

[Solução de referência em `image.go`](https://github.com/golang/website/blob/ab22a67e6e471ae7f2d6dbbf77eb336788cb9673/_content/tour/solutions/image.go)

```go
// Copyright 2012 The Go Authors.  All rights reserved.
// Use of this source code is governed by a BSD-style
// license that can be found in the LICENSE file.

package main

import (
	"image"
	"image/color"

	"golang.org/x/tour/pic"
)

type Image struct {
	Height, Width int
}

func (m Image) ColorModel() color.Model {
	return color.RGBAModel
}

func (m Image) Bounds() image.Rectangle {
	return image.Rect(0, 0, m.Height, m.Width)
}

func (m Image) At(x, y int) color.Color {
	c := uint8(x ^ y)
	return color.RGBA{c, c, 255, 255}
}

func main() {
	m := Image{256, 256}
	pic.ShowImage(m)
}
```

<!-- fala: A solução usa uma struct com altura e largura. O método ColorModel escolhe RGBA e Bounds informa o retângulo da imagem. O método At calcula o ou exclusivo entre xis e ípsilon e converte o resultado para oito bits sem sinal. A cor usa esse número nos dois primeiros canais. O programa cria uma imagem quadrada de duzentos e cinquenta e seis pixels de lado e a exibe. -->

**Nota do Caderno.** A imagem da solução é quadrada. Para uma imagem retangular, passe primeiro a largura e depois a altura, na ordem `image.Rect(0, 0, m.Width, m.Height)`.
