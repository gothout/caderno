Ao comparar os dois programas anteriores, você pode perceber que uma função que declara um argumento do tipo ponteiro precisa receber um ponteiro.

```go
var v Vertex
ScaleFunc(v, 5)  // Compile error!
ScaleFunc(&v, 5) // OK
```

<!-- fala: O primeiro exemplo declara vê como Vertex. Passar vê diretamente para ScaleFunc com o fator cinco causa um erro de compilação. Passar o endereço de vê funciona. -->

Já um método com receiver por ponteiro pode ser chamado tanto a partir de um valor quanto a partir de um ponteiro.

```go
var v Vertex
v.Scale(5)  // OK
p := &v
p.Scale(10) // OK
```

<!-- fala: Podemos chamar vê ponto Scale com o fator cinco. Depois podemos guardar o endereço de vê em pê e chamar pê ponto Scale com o fator dez. -->

Na instrução `v.Scale(5)`, `v` é um valor. Mesmo assim, o método com receiver por ponteiro é chamado automaticamente. Como `Scale` recebe um ponteiro, Go facilita a escrita e interpreta essa instrução como `(&v).Scale(5)`. Nesse exemplo, é possível obter o endereço de `v`.

```go
package main

import "fmt"

type Vertex struct {
	X, Y float64
}

func (v *Vertex) Scale(f float64) {
	v.X = v.X * f
	v.Y = v.Y * f
}

func ScaleFunc(v *Vertex, f float64) {
	v.X = v.X * f
	v.Y = v.Y * f
}

func main() {
	v := Vertex{3, 4}
	v.Scale(2)
	ScaleFunc(&v, 10)

	p := &Vertex{4, 3}
	p.Scale(3)
	ScaleFunc(p, 8)

	fmt.Println(v, p)
}
```

<!-- fala: O vértice vê começa em três e quatro. O método multiplica as coordenadas por dois. A função, chamada com o endereço de vê, multiplica as novas coordenadas por dez. Chegamos a sessenta e oitenta. O ponteiro pê começa apontando para quatro e três. As multiplicações por três e por oito resultam em noventa e seis e setenta e dois. O programa mostra os dois resultados. -->

[Abra o Go Playground](https://go.dev/play/), cole o programa no editor e clique em **Run** para executá-lo.
