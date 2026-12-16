Compare as soluções depois de tentar cada desafio. Cada trecho substitui ou completa o código da respectiva página do [Tour](https://go.dev/tour/list). Cole apenas a parte correspondente ao exercício. Há duas funções chamadas `Sqrt` com assinaturas diferentes, uma para cada etapa.

## Raiz quadrada

Comece pelo [exercício de laços](https://go.dev/tour/flowcontrol/8). Para uma aproximação positiva `z`, a média entre `z` e `x/z` aproxima a raiz. Use a biblioteca `math` no bloco de importações. Trate o zero antes da divisão e limite o total de passos.

```go
func Sqrt(x float64) float64 {
    if x == 0 {
        return 0
    }
    if x < 0 {
        return math.NaN()
    }
    z := 1.0
    for i := 0; i < 1000; i++ {
        proximo := (z + x/z) / 2
        if math.Abs(proximo-z) <= 1e-12*proximo {
            return proximo
        }
        z = proximo
    }
    return z
}
```

Teste com 0, 2, 4 e 0,25. Para 2, espere aproximadamente 1,41421356. Compare com `math.Sqrt`. A aproximação acima serve para números finitos e para estudar o algoritmo. Em aplicações, prefira a função da biblioteca.

## Uma imagem com slices

```go
func Pic(dx, dy int) [][]uint8 {
    linhas := make([][]uint8, dy)
    for y := range linhas {
        linhas[y] = make([]uint8, dx)
        for x := range linhas[y] {
            linhas[y][x] = uint8(x ^ y)
        }
    }
    return linhas
}
```

A dimensão externa representa a altura. Cada linha reserva sua própria região de memória. O operador `^` faz o ou exclusivo bit a bit. Troque por `x + y` para mudar o desenho. O tipo `uint8` retém apenas os oito bits menos significativos.

## Contagem de palavras

Importe `strings` junto com o pacote do exercício.

```go
func WordCount(s string) map[string]int {
    quantidades := make(map[string]int)
    for _, palavra := range strings.Fields(s) {
        quantidades[palavra]++
    }
    return quantidades
}
```

A leitura de uma chave ausente retorna o valor zero de `int`. O incremento resolve tanto o primeiro quanto os próximos usos. `strings.Fields` separa campos por espaços em branco. O exercício mantém pontuação e diferenças entre maiúsculas e minúsculas.

## Fibonacci e estado local

```go
func fibonacci() func() int {
    a, b := 0, 1
    return func() int {
        resultado := a
        a, b = b, a+b
        return resultado
    }
}
```

Cada chamada de `fibonacci` cria uma sequência independente. A função retornada conserva acesso a `a` e `b`. Os dois lados direitos são avaliados antes da atualização, de modo que `a+b` usa os valores anteriores.

## Formatação de um endereço IP

O exercício já declara o tipo `IPAddr` e importa `fmt`. Adicione o método fora de `main`.

```go
func (ip IPAddr) String() string {
    return fmt.Sprintf("%d.%d.%d.%d", ip[0], ip[1], ip[2], ip[3])
}
```

O método implementa `fmt.Stringer`. A ordem em que os nomes aparecem na saída pode variar porque a iteração percorre um map.

## Erros personalizados

No segundo desafio de raiz quadrada, troque a função anterior por esta versão. Importe `math` e mantenha `fmt`. Ao converter o erro para `float64` na mensagem, evitamos que a formatação chame `Error` outra vez.

```go
type ErrNegativeSqrt float64

func (e ErrNegativeSqrt) Error() string {
    return fmt.Sprintf("cannot Sqrt negative number: %v", float64(e))
}

func Sqrt(x float64) (float64, error) {
    if x < 0 {
        return 0, ErrNegativeSqrt(x)
    }
    return math.Sqrt(x), nil
}
```

A parte importante é poder reconhecer o erro sem analisar a mensagem. Para testar a cadeia de erros, use `var negativo ErrNegativeSqrt` e `errors.As(err, &negativo)`, com a importação do pacote `errors`.

## Um leitor que nunca termina

```go
func (MyReader) Read(p []byte) (int, error) {
    for i := range p {
        p[i] = 'A'
    }
    return len(p), nil
}
```

O contrato de `io.Reader` usa um buffer fornecido pelo chamador. Este leitor gera dados infinitamente. Fora do exercício, limite o consumo com `io.LimitReader`.

## Transformação ROT13

Use o campo `r` já fornecido em `rot13Reader`. Processe apenas os bytes realmente lidos. O leitor pode entregar dados e um erro na mesma chamada.

```go
func (r rot13Reader) Read(p []byte) (int, error) {
    n, err := r.r.Read(p)
    for i, b := range p[:n] {
        switch {
        case b >= 'A' && b <= 'Z':
            p[i] = 'A' + (b-'A'+13)%26
        case b >= 'a' && b <= 'z':
            p[i] = 'a' + (b-'a'+13)%26
        }
    }
    return n, err
}
```

Aplique a transformação duas vezes ao mesmo texto para recuperar o original. O objetivo é entender composição de leitores. ROT13 não oferece proteção de dados.

## Imagem por meio de uma interface

Inclua `image` e `image/color` nas importações. Mantenha a estrutura `Image` do exercício.

```go
func (Image) Bounds() image.Rectangle {
    return image.Rect(0, 0, 256, 256)
}

func (Image) ColorModel() color.Model {
    return color.RGBAModel
}

func (Image) At(x, y int) color.Color {
    v := uint8(x ^ y)
    return color.RGBA{R: v, G: v, B: 255, A: 255}
}
```

Só é preciso saber calcular um pixel por vez. Nenhuma matriz é armazenada.

## Lista genérica

Acrescente um método ao tipo `List[T]`. Um receptor nulo representa uma lista vazia.

```go
func (l *List[T]) Valores() []T {
    var itens []T
    for atual := l; atual != nil; atual = atual.next {
        itens = append(itens, atual.val)
    }
    return itens
}
```

Em `main`, construa `l := &List[int]{val: 2, next: &List[int]{val: 5}}`. A chamada `l.Valores()` devolve o slice `[]int{2, 5}`. A assinatura funciona também com strings e outros tipos.

## Árvores equivalentes

O passeio em ordem visita a esquerda, a raiz e a direita. Só a chamada externa fecha o canal. Em `Same`, mesmo após detectar diferença, consuma ambos os canais até o fim. Assim nenhum produtor permanece bloqueado tentando enviar um valor.

```go
func Walk(t *tree.Tree, ch chan int) {
    defer close(ch)
    var visitar func(*tree.Tree)
    visitar = func(no *tree.Tree) {
        if no == nil {
            return
        }
        visitar(no.Left)
        ch <- no.Value
        visitar(no.Right)
    }
    visitar(t)
}

func Same(t1, t2 *tree.Tree) bool {
    a, b := make(chan int), make(chan int)
    go Walk(t1, a)
    go Walk(t2, b)
    iguais := true
    for {
        x, okX := <-a
        y, okY := <-b
        if !okX && !okY {
            return iguais
        }
        if okX != okY || x != y {
            iguais = false
        }
    }
}
```

Teste `Same(tree.New(1), tree.New(1))` e `Same(tree.New(1), tree.New(2))`. Espere `true` e `false`. Também teste duas árvores vazias e uma árvore vazia contra uma não vazia.

## Coleta concorrente com dados simulados

Use o `fakeFetcher` fornecido pelo Tour. Substitua a função `Crawl` e preserve o restante. A busca por níveis impede que o mesmo endereço seja encontrado primeiro por um caminho longo e fique sem profundidade para seus filhos. Uma única goroutine coordena o conjunto de páginas visitadas, dispensando uma trava.

```go
func Crawl(url string, depth int, fetcher Fetcher) {
    visitadas := make(map[string]bool)
    fila := []string{url}
    for nivel := 0; nivel < depth && len(fila) > 0; nivel++ {
        resultados := make(chan []string)
        pendentes := 0
        for _, endereco := range fila {
            if visitadas[endereco] {
                continue
            }
            visitadas[endereco] = true
            pendentes++
            go func(u string) {
                corpo, links, err := fetcher.Fetch(u)
                if err != nil {
                    fmt.Println(err)
                    resultados <- nil
                    return
                }
                fmt.Printf("found: %s %q\n", u, corpo)
                resultados <- links
            }(endereco)
        }
        fila = nil
        for i := 0; i < pendentes; i++ {
            fila = append(fila, (<-resultados)...)
        }
    }
}
```

O erro na página `/cmd/` faz parte dos dados simulados. Cada tarefa envia exatamente um resultado, inclusive quando falha. A coordenação sabe quantas respostas receber. Para o exemplo fechado do Tour há poucas páginas. O laboratório de concorrência ensina a limitar o número de tarefas quando o volume de dados aumenta.
