Os literais de map se parecem com os literais de struct, com a diferença de que as chaves de cada entrada são obrigatórias.

```go
package main

import "fmt"

type Vertex struct {
	Lat, Long float64
}

var m = map[string]Vertex{
	"Bell Labs": Vertex{
		40.68433, -74.39967,
	},
	"Google": Vertex{
		37.42202, -122.08408,
	},
}

func main() {
	fmt.Println(m)
}
```

<!-- fala: O literal usa strings como chaves e valores do tipo Vertex. A primeira entrada associa o nome Bell Labs a uma latitude e uma longitude. A segunda guarda as coordenadas do Google. O programa imprime o map com as duas associações. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
