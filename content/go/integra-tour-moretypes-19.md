Um *map* associa chaves a valores.

O valor zero de um map é `nil`. Um map `nil` não tem chaves e não permite adicionar nenhuma.

A função `make` devolve um map do tipo indicado, inicializado e pronto para uso.

```go
package main

import "fmt"

type Vertex struct {
	Lat, Long float64
}

var m map[string]Vertex

func main() {
	m = make(map[string]Vertex)
	m["Bell Labs"] = Vertex{
		40.68433, -74.39967,
	}
	fmt.Println(m["Bell Labs"])
}
```

<!-- fala: O tipo Vertex tem dois campos de ponto flutuante, latitude e longitude. O map usa uma string como chave e um vértice como valor. O programa inicializa o map com make, guarda as coordenadas de Bell Labs e consulta o mesmo nome. A saída mostra a latitude próxima de quarenta vírgula sessenta e oito e a longitude próxima de menos setenta e quatro vírgula quatro. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
