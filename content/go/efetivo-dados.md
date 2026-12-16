Você está escrevendo uma função que recebe dez números e precisa de espaço para guardar até cem. O que significa dizer que um slice tem tamanho dez, mas capacidade cem? Antes de escolher como criar a coleção, vamos separar o valor que existe agora do espaço reservado para crescer.

## Zero value, new e make

O **zero value** é o estado inicial de uma variável declarada sem um valor explícito. Um inteiro começa em zero e uma string começa vazia. Alguns tipos da biblioteca padrão foram projetados para já funcionar nesse estado.

```go
type SyncedBuffer struct {
    lock    sync.Mutex
    buffer  bytes.Buffer
}
```

O exemplo combina um `sync.Mutex` inicialmente destravado com um `bytes.Buffer` inicialmente vazio. Declarar `var v SyncedBuffer` já cria um valor útil. Escrever `p := new(SyncedBuffer)` fornece um ponteiro para um valor com a mesma inicialização. O ponteiro ajuda quando vários métodos precisam atuar sobre a mesma instância. Não copie um mutex depois que ele começou a ser usado.

Se o tipo exigir configuração, uma função como `NewFile` pode validar os argumentos e devolver um ponteiro para uma struct criada com um **composite literal**, expressão que reúne os campos em um único valor. No exemplo esquemático do guia, os demais campos de `File` ficam com seus valores iniciais.

```go
return &File{fd: fd, name: name}
```

`make` inicializa três famílias de tipos que precisam de estruturas internas para certas operações. `make([]int, 10, 100)` cria dez posições acessíveis e capacidade para cem. `make(map[string]int)` prepara um map para receber chaves. `make(chan int, 2)` cria um channel com espaço para dois valores pendentes.

## Copiar ou compartilhar?

Um array como `[3]int` inclui o tamanho no tipo. Ao passar esse array por valor, copiamos os três números. Um slice como `[]int` descreve um intervalo sobre um array. Ao copiar o slice, os dois descritores ainda podem apontar para os mesmos elementos.

```go
a := []int{10, 20, 30}
b := a[:2]
b[0] = 11
b = append(b, 99)
fmt.Println(a, b)
```

A saída é `[11 20 99] [11 20 99]`. O slice `b` podia crescer dentro do array original. Se a capacidade fosse insuficiente, `append` precisaria de um novo array. É por isso que guardamos o resultado da chamada. Para acrescentar todos os itens de outro slice, o sufixo `...` expande esses valores.

```go
x := []int{1,2,3}
y := []int{4,5,6}
x = append(x, y...)
fmt.Println(x)
```

## Imagens e matrizes

Um array `[3][3]float64` representa uma matriz de tamanho fixo. Um slice de slices aceita comprimentos definidos durante a execução. Para uma imagem com `YSize` linhas e `XSize` colunas, há duas estratégias no guia. Na primeira, cada linha recebe espaço próprio.

```go
// Allocate the top-level slice.
picture := make([][]uint8, YSize) // One row per unit of y.
// Loop over the rows, allocating the slice for each row.
for i := range picture {
    picture[i] = make([]uint8, XSize)
}
```

Na segunda, um único bloco de pixels fornece o espaço para todas as linhas.

```go
// Allocate the top-level slice, the same as before.
picture := make([][]uint8, YSize) // One row per unit of y.
// Allocate one large slice to hold all the pixels.
pixels := make([]uint8, XSize*YSize) // Has type []uint8 even though picture is [][]uint8.
// Loop over the rows, slicing each row from the front of the remaining pixels slice.
for i := range picture {
    picture[i], pixels = pixels[:XSize], pixels[XSize:]
}
```

As linhas da segunda versão podem alcançar o restante do bloco quando crescem. Se o programa usar `append` em uma linha, defina a capacidade junto com o comprimento usando `pixels[:XSize:XSize]`. Assim, um acréscimo precisa alocar um novo array em vez de alcançar a linha vizinha.

## Uma chave ausente também pode devolver zero

A tabela didática do guia associa abreviações de fusos a deslocamentos em segundos.

```go
var timeZone = map[string]int{
    "UTC":  0*60*60,
    "EST": -5*60*60,
    "CST": -6*60*60,
    "MST": -7*60*60,
    "PST": -8*60*60,
}
```

`timeZone["UTC"]` devolve zero. Uma chave inexistente também devolve zero. A segunda resposta da consulta resolve a dúvida.

```go
seconds, ok := timeZone["UTC"]
fmt.Println(seconds, ok)
_, present := timeZone["XYZ"]
fmt.Println(present)
```

O terminal mostra `0 true` e depois `false`. A instrução `delete(timeZone, "PST")` remove uma entrada se ela existir. Para fusos reais, com regras históricas e possíveis mudanças de horário, consulte `time.LoadLocation`.

## Enxergue os tipos e os valores

O package `fmt` escreve no terminal com `Printf`, em um `io.Writer` com `Fprintf` e em uma string com `Sprintf`. Um formato como `%v` escolhe uma apresentação padrão. `%+v` inclui nomes de campos em structs. `%#v` mostra uma representação próxima da sintaxe Go e `%T` informa o tipo.

```go
type T struct {
    a int
    b float64
    c string
}
t := &T{ 7, -2.35, "abc\tdef" }
fmt.Printf("%v\n", t)
fmt.Printf("%+v\n", t)
fmt.Printf("%#v\n", t)
fmt.Printf("%#v\n", timeZone)
```

```text
&{7 -2.35 abc   def}
&{a:7 b:-2.35 c:abc     def}
&main.T{a:7, b:-2.35, c:"abc\tdef"}
map[string]int{"CST":-21600, "EST":-18000, "MST":-25200, "PST":-28800, "UTC":0}
```

Um método `String() string` permite personalizar a impressão. Evite chamar o formatador passando o mesmo valor dentro do próprio método. Isso pode iniciar uma sequência infinita de chamadas. Converta o valor para a string básica antes de formatar.

```go
type MyString string
func (m MyString) String() string {
    return fmt.Sprintf("MyString=%s", string(m)) // OK: note conversion.
}
```

Na assinatura de `Printf`, o final `...any` indica uma função **variadic**, que recebe uma quantidade variável de argumentos. Dentro dela, o parâmetro funciona como um slice. Se você criar uma função que encaminha esses argumentos, use `fmt.Printf(format, args...)`.

## Exercício resolvido

No exemplo de `a` e `b`, como alterar tanto `b[0]` quanto o comprimento de `b` sem tocar no array de `a`? Faça uma cópia dos dois primeiros elementos antes de modificar os dados.

```go
b := append([]int(nil), a[:2]...)
```

Com essa linha no lugar de `b := a[:2]`, a saída passa a ser `[10 20 30] [11 20 99]`. Restringir apenas a capacidade protegeria o crescimento, mas o primeiro elemento ainda seria compartilhado.
