As **built-in functions** fazem parte da linguagem. Você pode usá-las sem importar pacotes. Algumas têm regras especiais, por exemplo aceitar tipos como argumentos ou trabalhar com várias categorias de valores.

## Criar, medir e reservar

`len` mede a quantidade atual de elementos. Para strings, conta bytes. `cap` informa a capacidade de arrays, slices e channels, além de funcionar com ponteiros para arrays. Um map permite consultar o tamanho atual, mas não a capacidade.

`make` inicializa slices, maps e channels. Cada linha abaixo é uma experiência separada. Observe por que certos tamanhos são rejeitados.

```go
s := make([]int, 10, 100)       // slice with len(s) == 10, cap(s) == 100
s := make([]int, 1e3)           // slice with len(s) == cap(s) == 1000
s := make([]int, 1<<63)         // illegal: len(s) is not representable by a value of type int
s := make([]int, 10, 0)         // illegal: len(s) > cap(s)
c := make(chan int, 10)         // channel with a buffer size of 10
m := make(map[string]int, 100)  // map with initial space for approximately 100 elements
```

`new(T)` fornece um pointer para uma variável de tipo `T` inicializada com o zero value. A partir do Go 1.26, `new(123)` também aceita uma expressão e devolve um ponteiro para uma variável inicializada com aquele valor.

## Acrescentar, copiar e limpar

`append` retorna o slice resultante. Guarde o retorno, pois pode ter ocorrido uma nova alocação. O operador `...` expande outro slice em uma sequência de argumentos.

```go
s0 := []int{0, 0}
s1 := append(s0, 2)                // append a single element     s1 is []int{0, 0, 2}
s2 := append(s1, 3, 5, 7)          // append multiple elements    s2 is []int{0, 0, 2, 3, 5, 7}
s3 := append(s2, s0...)            // append a slice              s3 is []int{0, 0, 2, 3, 5, 7, 0, 0}
s4 := append(s3[3:6], s3[2:]...)   // append overlapping slice    s4 is []int{3, 5, 7, 2, 3, 5, 7, 0, 0}

var t []interface{}
t = append(t, 42, 3.1415, "foo")   //                             t is []interface{}{42, 3.1415, "foo"}

var b []byte
b = append(b, "bar"...)            // append string contents      b is []byte{'b', 'a', 'r' }
```

`copy` transfere a quantidade que cabe no menor dos dois comprimentos. O retorno informa quantos elementos foram copiados. As áreas podem se sobrepor.

```go
var a = [...]int{0, 1, 2, 3, 4, 5, 6, 7}
var s = make([]int, 6)
var b = make([]byte, 5)
n1 := copy(s, a[0:])            // n1 == 6, s is []int{0, 1, 2, 3, 4, 5}
n2 := copy(s, s[2:])            // n2 == 4, s is []int{2, 3, 4, 5, 4, 5}
n3 := copy(b, "Hello, World!")  // n3 == 5, b is []byte("Hello")
```

`clear(s)` zera os elementos visíveis do slice sem alterar seu comprimento. `clear(m)` remove todas as entradas do map. Para remover apenas uma chave, use `delete(m, chave)`. Uma chave inexistente não causa erro.

## Encerrar um channel

`close(ch)` indica que não haverá mais envios. Quem recebe ainda pode consumir o buffer. Depois, `v, ok := <-ch` devolve o zero value e `false`. Enviar para um channel fechado, fechá-lo duas vezes ou fechar um channel nulo causa `panic`.

## Menor, maior e números complexos

`min` e `max` aceitam um ou mais valores ordenáveis. As strings são comparadas em ordem lexicográfica de bytes. Um slice não pode ser expandido diretamente nessas duas chamadas. Para uma coleção, consulte `slices.Min` e `slices.Max`, verificando antes se há elementos.

`complex(2, 3)` constrói um número com parte real 2 e parte imaginária 3. `real` e `imag` recuperam essas partes. A precisão do resultado acompanha os tipos de ponto flutuante envolvidos.

## Panic e recover

`panic` interrompe o fluxo normal da goroutine. `recover` pode interceptar o valor do panic quando chamado diretamente em uma função adiada na mesma goroutine. Falhas esperadas, como um arquivo ausente, costumam ser representadas por `error`. Para escrever mensagens em aplicações, prefira `fmt` ou um logger. Os built-ins `print` e `println` foram concebidos para diagnóstico básico.

## Exercício

Crie `s := []int{1, 2, 3}` e execute `clear(s)`. O que mostram `len(s)` e `s`? O comprimento continua três e os três elementos agora valem zero. Para ficar com comprimento zero sem descartar a capacidade, use `s = s[:0]`.
