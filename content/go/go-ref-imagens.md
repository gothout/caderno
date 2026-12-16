Uma aula concluída em 75% pode ser mostrada por uma barra de duzentos pixels com cento e cinquenta pixels preenchidos. Vamos montar essa imagem na memória, codificar em PNG e confirmar suas dimensões antes de pensar em arquivo ou resposta HTTP.

## Trabalhe com retângulos

```go
package main

import (
    "bytes"
    "fmt"
    "image"
    "image/color"
    "image/draw"
    "image/png"
    "log"
)

func main() {
    img := image.NewRGBA(image.Rect(0, 0, 200, 12))
    fundo := image.NewUniform(color.RGBA{225, 230, 234, 255})
    ativo := image.NewUniform(color.RGBA{0, 130, 115, 255})
    draw.Draw(img, img.Bounds(), fundo, image.Point{}, draw.Src)
    draw.Draw(img, image.Rect(0, 0, 150, 12), ativo, image.Point{}, draw.Src)

    var data bytes.Buffer
    if err := png.Encode(&data, img); err != nil { log.Fatal(err) }
    config, formato, err := image.DecodeConfig(&data)
    if err != nil { log.Fatal(err) }
    fmt.Println(formato, config.Width, config.Height)
}
```

[image](https://pkg.go.dev/image@go1.27.4) define `Image`, `Point` e `Rectangle`. Os limites máximos do retângulo ficam de fora. A região que termina em 150 ocupa os pixels de zero a 149. A chamada `image.DecodeConfig` permite identificar formato e dimensões sem decodificar todos os pixels. Se precisar reler os dados, use um novo reader sobre o conteúdo original.

## Escolha cores e composição

[image/color](https://pkg.go.dev/image/color@go1.27.4) fornece modelos de cor, incluindo `RGBA` e `NRGBA`. No exemplo, o último valor é 255 para opacidade total. [image/draw](https://pkg.go.dev/image/draw@go1.27.4) copia ou combina regiões. `draw.Src` substitui o destino pela origem. `draw.Over` leva em conta a transparência já presente. O [guia de desenho](https://go.dev/blog/go-imagedraw-package) apresenta operações com máscaras.

[image/color/palette](https://pkg.go.dev/image/color/palette@go1.27.4) inclui conjuntos de cores como `Plan9` e `WebSafe`. Uma imagem `Paletted` armazena índices para uma paleta. Isso é útil em formatos com número reduzido de cores.

## Escolha o formato de saída

[image/png](https://pkg.go.dev/image/png@go1.27.4) é adequado quando você precisa preservar os pixels, inclusive em diagramas e interfaces. [image/jpeg](https://pkg.go.dev/image/jpeg@go1.27.4) oferece compressão com perda e permite selecionar a qualidade por `jpeg.Options`. [image/gif](https://pkg.go.dev/image/gif@go1.27.4) fornece `DecodeAll` e `EncodeAll` para conjuntos de frames com duração individual. Os decodificadores se registram quando os respectivos packages são importados.

## Exercício resolvido

Como desenhar 40% da barra? Calcule `largura := img.Bounds().Dx() * 40 / 100`. Use essa largura como limite superior do segundo retângulo. O primeiro pixel da cor de fundo após a parte preenchida será o de índice 80. Para valores vindos da aplicação, limite o percentual ao intervalo de zero a cem.
