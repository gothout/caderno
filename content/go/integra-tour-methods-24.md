O [pacote image](https://go.dev/pkg/image/#Image) define a interface `Image`.

```go
package image

type Image interface {
    ColorModel() color.Model
    Bounds() Rectangle
    At(x, y int) color.Color
}
```

<!-- fala: A interface tem três métodos. ColorModel devolve o modelo de cores. Bounds devolve o retângulo que delimita a imagem. At recebe as coordenadas inteiras xis e ípsilon e devolve a cor desse ponto. -->

**Observação.** O tipo `Rectangle` devolvido por `Bounds` é, na verdade, [`image.Rectangle`](https://go.dev/pkg/image/#Rectangle). O nome abreviado aparece porque a declaração está dentro do pacote `image`.

Consulte [a documentação](https://go.dev/pkg/image/#Image) para conhecer todos os detalhes.

Os tipos `color.Color` e `color.Model` também são interfaces. Por enquanto, vamos deixar esse detalhe de lado e usar as implementações predefinidas `color.RGBA` e `color.RGBAModel`. O [pacote image/color](https://go.dev/pkg/image/color/) define essas interfaces e esses tipos.

```go
package main

import (
	"fmt"
	"image"
)

func main() {
	m := image.NewRGBA(image.Rect(0, 0, 100, 100))
	fmt.Println(m.Bounds())
	fmt.Println(m.At(0, 0).RGBA())
}
```

<!-- fala: O programa cria uma imagem no modelo RGBA com cem pixels de largura e cem de altura. A primeira impressão mostra o retângulo que vai da origem até o limite cem em cada eixo. Depois, consulta o pixel zero, zero. Como a imagem acabou de ser alocada, os valores de vermelho, verde, azul e transparência aparecem todos como zero. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
