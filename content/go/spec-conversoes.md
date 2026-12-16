Converter um valor em Go é escrever qual representação você deseja obter. Para entender uma conversão, confira se a linguagem permite o destino, se o valor cabe nele e se a operação compartilha memória.

## Números e constantes

`float64(paginas)` permite fazer uma divisão com parte fracionária. A ordem importa.

```go
total, dias := 5, 2
fmt.Println(float64(total / dias))
fmt.Println(float64(total) / float64(dias))
```

A primeira divisão já perdeu a parte fracionária e imprime dois. A segunda imprime 2,5. Converter um número de ponto flutuante em inteiro descarta a fração em direção a zero quando o resultado cabe.

Uma conversão de constante precisa ser representável no destino. Uma conversão em execução entre inteiros pode perder bits. Assim, `uint8(300)` é rejeitado na compilação, mas `n := 300` seguido por `uint8(n)` produz 44.

## Strings, bytes e runes

`[]byte(s)` dá acesso à sequência de bytes. `[]rune(s)` decodifica os code points. A conversão inversa de um slice de runes codifica os caracteres em UTF-8.

```go
string('a')          // "a"
string(65)           // "A"
string('\xf8')       // "\u00f8" == "ø" == "\xc3\xb8"
string(-1)           // "\ufffd" == "\xef\xbf\xbd"

type myString string
myString('\u65e5')   // "\u65e5" == "日" == "\xe6\x97\xa5"
```

`string(65)` produz a letra A. Para obter os algarismos do número, use `strconv.Itoa(65)`. Valores que não representam um code point válido viram o caractere de substituição ao serem convertidos para string.

## Do slice para um array

O manual compara um slice de comprimento dois e capacidade quatro com arrays de diferentes tamanhos. Examine cada linha separadamente, pois algumas foram feitas para falhar.

```go
s := make([]byte, 2, 4)

a0 := [0]byte(s)
a1 := [1]byte(s[1:])     // a1[0] == s[1]
a2 := [2]byte(s)         // a2[0] == s[0]
a4 := [4]byte(s)         // panics: len([4]byte) > len(s)

s0 := (*[0]byte)(s)      // s0 != nil
s1 := (*[1]byte)(s[1:])  // &s1[0] == &s[1]
s2 := (*[2]byte)(s)      // &s2[0] == &s[0]
s4 := (*[4]byte)(s)      // panics: len([4]byte) > len(s)

var t []string
t0 := [0]string(t)       // ok for nil slice t
t1 := (*[0]string)(t)    // t1 == nil
t2 := (*[1]string)(t)    // panics: len([1]string) > len(t)

u := make([]byte, 0)
u0 := (*[0]byte)(u)      // u0 != nil
```

A conversão para `[2]byte` copia os dois bytes. A conversão para `*[2]byte` cria um pointer para a área original. A possibilidade de converter depende do comprimento atual do slice. A capacidade sobrando no array não autoriza acessar posições além desse comprimento.

## Ordem de avaliação

Chamadas de função, chamadas de método, recebimentos em channels e operações lógicas têm uma ordem lexical definida nos contextos da especificação. Isso não define toda a ordem entre uma leitura simples e uma chamada que altera o mesmo dado.

```go
a := 1
f := func() int { a++; return a }
x := []int{a, f()}            // x may be [1, 2] or [2, 2]: evaluation order between a and f() is not specified
m := map[int]int{a: 1, a: 2}  // m may be {2: 1} or {2: 2}: evaluation order between the two map assignments is not specified
n := map[int]int{a: f()}      // n may be {2: 3} or {3: 3}: evaluation order between the key and the value is not specified
```

No primeiro slice, a leitura de `a` pode observar o valor anterior ou posterior ao incremento em `f`. Para tirar a dúvida, guarde o valor anterior em uma variável antes de chamar a função.

## Exercício

Como criar uma cópia dos quatro primeiros bytes de `dados`, sem compartilhar alterações? Confira `len(dados) >= 4` e faça `copia := [4]byte(dados)`. A forma com asterisco compartilharia os bytes.
