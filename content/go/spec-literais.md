Queremos representar uma linha em um desenho. A linha tem dois pontos no espaço e um nome. Uma possibilidade é criar a estrutura vazia e preencher cada campo. Outra é escrever os valores iniciais junto do tipo. Essa segunda forma é o **composite literal**.

## Como uma expressão encontra um valor

Um **operand** é aquilo sobre o que uma operação atua. Em `x + 3`, os operandos são `x` e `3`. Também podem aparecer nomes qualificados, que indicam o pacote de origem, como `math.Pi`. Fora do pacote, só seus nomes exportados ficam disponíveis.

O manual usa estes três tipos.

```go
type Object  struct { name, color string }
type Point3D struct { Object; x, y, z float64 }
type Line    struct { Object; p, q Point3D }
```

`Object` guarda nome e cor. `Point3D` incorpora `Object` e acrescenta as coordenadas. `Line` incorpora `Object` e acrescenta dois pontos.

```go
origin := Point3D{}                                       // zero value for Point3D
line1 := Line{Object{}, origin, Point3D{y: -4, z: 12.3}}  // zero value for line1.q.x
line2 := Line{name: "diagonal", q: Point3D{1, 1, 1}}      // zero value for line2.Object.color, line2.p
```

`origin` começa com os valores zero de todos os campos. `line1` usa a ordem em que os campos foram declarados. `line2` usa nomes e omite os campos que devem continuar com o zero value.

No Go 1.27, um campo promovido válido como `name` pode aparecer como chave desse literal. Em versões anteriores, use `Object: Object{name: "diagonal"}`. Evite preencher o objeto inteiro e também um campo dentro dele na mesma declaração. O exemplo a seguir mostra uma combinação inválida.

```go
obj   := Object{"edge", "black"}
line3 := Line{Object: obj, name: "diagonal"}              // invalid: name denotes a field inside Object
```

## Arrays, slices e maps

Em uma lista de valores, é possível indicar índices específicos. Em `[...]int{2: 30, 5: 60}`, o maior índice é cinco, portanto o array tem seis posições. As posições não preenchidas contêm zeros.

Quando o formato interno já está claro pelo tipo externo, pode-se omitir a repetição desse tipo. Assuma que `Point` tem dois campos numéricos.

```go
[...]Point{{1.5, -3.5}, {0, 0}}     // same as [...]Point{Point{1.5, -3.5}, Point{0, 0}}
[][]int{{1, 2, 3}, {4, 5}}          // same as [][]int{[]int{1, 2, 3}, []int{4, 5}}
[][]Point{{{0, 1}, {1, 2}}}         // same as [][]Point{[]Point{Point{0, 1}, Point{1, 2}}}
map[string]Point{"orig": {0, 0}}    // same as map[string]Point{"orig": Point{0, 0}}
map[Point]string{{0, 0}: "orig"}    // same as map[Point]string{Point{0, 0}: "orig"}

type PPoint *Point
[2]*Point{{1.5, -3.5}, {}}          // same as [2]*Point{&Point{1.5, -3.5}, &Point{}}
[2]PPoint{{1.5, -3.5}, {}}          // same as [2]PPoint{PPoint(&Point{1.5, -3.5}), PPoint(&Point{})}
```

Em um map, a parte antes dos dois-pontos é a chave. Em um slice ou array, ela indica o índice. Chaves constantes repetidas no mesmo literal são inválidas.

## Funções escritas como valores

Um **function literal** é uma função sem nome declarada no lugar onde se espera um valor.

```go
fator := 2
dobro := func(n int) int { return n * fator }
fmt.Println(dobro(5))
```

Essa função é uma **closure** porque conserva acesso a uma variável externa. Alterar `fator` para três antes da chamada faz o resultado passar de dez para quinze.

## Desafio

Qual é o resultado de `len([]string{3: "fim"})`? Quatro. A primeira posição é zero e as três posições anteriores à palavra ficam com a string vazia.
