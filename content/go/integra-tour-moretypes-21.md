Quando o tipo de cada elemento já aparece como um nome de tipo na declaração externa do literal, você pode omitir esse nome nos elementos.

```go
package main

import "fmt"

type Vertex struct {
	Lat, Long float64
}

var m = map[string]Vertex{
	"Bell Labs": {40.68433, -74.39967},
	"Google":    {37.42202, -122.08408},
}

func main() {
	fmt.Println(m)
}
```

<!-- fala: O map continua associando strings a vértices. Como o tipo Vertex já está indicado na parte externa, depois de cada chave bastam as chaves de abertura e fechamento com a latitude e a longitude. A saída continua mostrando as mesmas coordenadas de Bell Labs e do Google. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
