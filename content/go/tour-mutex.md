Duas tarefas podem comunicar um resultado por channel ou coordenar o acesso ao mesmo estado. O primeiro exercício usa uma sequência de valores. O segundo protege um map enquanto várias tarefas atualizam contadores.

## Árvores com a mesma sequência

Duas árvores de busca podem organizar os mesmos números em formatos diferentes. Percorra primeiro a esquerda, depois o nó e por fim a direita. Nas árvores ordenadas do exercício esse percurso produz os valores em ordem crescente.

A função `tree.New(k)` cria uma árvore com os números de `k` até `10*k` em passos de `k`. O formato pode variar. Complete as funções abaixo.

```go
package main

import "golang.org/x/tour/tree"

// Walk walks the tree t sending all values
// from the tree to the channel ch.
func Walk(t *tree.Tree, ch chan int)

// Same determines whether the trees
// t1 and t2 contain the same values.
func Same(t1, t2 *tree.Tree) bool

func main() {
}
```

Inicie `Walk` em uma goroutine e faça a tarefa consumidora percorrer o channel. Feche o channel apenas quando terminar toda a árvore. Depois compare os dois fluxos em `Same`. Se um fluxo terminar antes do outro, as árvores não são equivalentes.

## Mutex e estado compartilhado

Uma **mutex** dá acesso exclusivo a uma região protegida. O código adquire a trava com `Lock`, acessa o map e depois libera com `Unlock`. A leitura precisa seguir o mesmo acordo da escrita.

```go
package main

import (
	"fmt"
	"sync"
	"time"
)

// SafeCounter is safe to use concurrently.
type SafeCounter struct {
	mu sync.Mutex
	v  map[string]int
}

// Inc increments the counter for the given key.
func (c *SafeCounter) Inc(key string) {
	c.mu.Lock()
	// Lock so only one goroutine at a time can access the map c.v.
	c.v[key]++
	c.mu.Unlock()
}

// Value returns the current value of the counter for the given key.
func (c *SafeCounter) Value(key string) int {
	c.mu.Lock()
	// Lock so only one goroutine at a time can access the map c.v.
	defer c.mu.Unlock()
	return c.v[key]
}

func main() {
	c := SafeCounter{v: make(map[string]int)}
	for i := 0; i < 1000; i++ {
		go c.Inc("somekey")
	}

	time.Sleep(time.Second)
	fmt.Println(c.Value("somekey"))
}
```

O exemplo do Tour usa uma pausa de um segundo para dar tempo às tarefas. Essa pausa não garante que todas terminaram. Para verificar o valor final em um programa real, use um **WaitGroup**, que permite aguardar a conclusão de todas as tarefas registradas.

```go
var grupo sync.WaitGroup
for i := 0; i < 1000; i++ {
    grupo.Add(1)
    go func() {
        defer grupo.Done()
        c.Inc("somekey")
    }()
}
grupo.Wait()
fmt.Println(c.Value("somekey"))
```

Substitua o laço e a pausa originais por esse trecho e remova o import de `time`. Agora o resultado esperado é mil.

## Exercício com dados simulados

Um **crawler** percorre páginas a partir dos links encontrados. O Tour fornece um `fakeFetcher` que responde usando dados locais. O código inicial faz a busca em série e repete páginas. Modifique `Crawl` para processar páginas em paralelo e visitar cada endereço uma única vez.

```go
package main

import (
	"fmt"
)

type Fetcher interface {
	// Fetch returns the body of URL and
	// a slice of URLs found on that page.
	Fetch(url string) (body string, urls []string, err error)
}

// Crawl uses fetcher to recursively crawl
// pages starting with url, to a maximum of depth.
func Crawl(url string, depth int, fetcher Fetcher) {
	// TODO: Fetch URLs in parallel.
	// TODO: Don't fetch the same URL twice.
	// This implementation doesn't do either:
	if depth <= 0 {
		return
	}
	body, urls, err := fetcher.Fetch(url)
	if err != nil {
		fmt.Println(err)
		return
	}
	fmt.Printf("found: %s %q\n", url, body)
	for _, u := range urls {
		Crawl(u, depth-1, fetcher)
	}
	return
}

func main() {
	Crawl("https://golang.org/", 4, fetcher)
}

// fakeFetcher is Fetcher that returns canned results.
type fakeFetcher map[string]*fakeResult

type fakeResult struct {
	body string
	urls []string
}

func (f fakeFetcher) Fetch(url string) (string, []string, error) {
	if res, ok := f[url]; ok {
		return res.body, res.urls, nil
	}
	return "", nil, fmt.Errorf("not found: %s", url)
}

// fetcher is a populated fakeFetcher.
var fetcher = fakeFetcher{
	"https://golang.org/": &fakeResult{
		"The Go Programming Language",
		[]string{
			"https://golang.org/pkg/",
			"https://golang.org/cmd/",
		},
	},
	"https://golang.org/pkg/": &fakeResult{
		"Packages",
		[]string{
			"https://golang.org/",
			"https://golang.org/cmd/",
			"https://golang.org/pkg/fmt/",
			"https://golang.org/pkg/os/",
		},
	},
	"https://golang.org/pkg/fmt/": &fakeResult{
		"Package fmt",
		[]string{
			"https://golang.org/",
			"https://golang.org/pkg/",
		},
	},
	"https://golang.org/pkg/os/": &fakeResult{
		"Package os",
		[]string{
			"https://golang.org/",
			"https://golang.org/pkg/",
		},
	},
}
```

Se várias tarefas compartilharem um map de páginas visitadas, a consulta e a marcação precisam acontecer juntas sob a mesma proteção. Outra opção é deixar a lista sob responsabilidade de uma única goroutine e pedir aos trabalhadores que devolvam os links.

## Confira sua solução

Compare `Same(tree.New(1), tree.New(1))` com `Same(tree.New(1), tree.New(2))`. A primeira chamada deve resultar em verdadeiro e a segunda em falso. Para a busca simulada, confira se nenhuma página é processada duas vezes. As [soluções comentadas](respostas-tour.md) mostram os dois algoritmos.
