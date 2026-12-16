Uma expressão curta como `aula.Autor.Nome` faz duas buscas de campo. O operador ponto forma um **selector**, que seleciona um campo ou método. Ler a expressão em etapas ajuda a descobrir quando é preciso verificar um ponteiro ou um índice.

## Campos promovidos

Quando uma struct incorpora outra, Go procura primeiro no nível mais externo. Só depois consulta os níveis incorporados. Se dois caminhos igualmente curtos oferecem o mesmo nome, o selector fica ambíguo. Escreva o caminho completo para dizer qual deles deseja.

```go
type Pessoa struct{ Nome string }
type Curso struct{ Pessoa }

c := Curso{Pessoa: Pessoa{Nome: "Bia"}}
fmt.Println(c.Nome)
fmt.Println(c.Pessoa.Nome)
```

As duas linhas mostram Bia. Um ponteiro para a estrutura também aceita a forma curta. Se a busca precisar atravessar um ponteiro nulo para alcançar o campo, ocorrerá `panic`.

## Method value e method expression

Um **method value** guarda o método associado ao receiver avaliado naquele momento. Uma **method expression** começa pelo tipo e produz uma função cujo primeiro argumento será o receiver.

```go
type S struct { *T }
type T int
func (t T) M() { print(t) }

t := new(T)
s := S{T: t}
f := t.M                    // receiver *t is evaluated and stored in f
g := s.M                    // receiver *(s.T) is evaluated and stored in g
*t = 42                     // does not affect stored receivers in f and g
```

Os valores `f` e `g` guardam uma cópia do receiver de tipo `T` antes da atribuição de 42. Chamá-los depois ainda imprime zero. Compare com `T.M(*t)`, que recebe o valor atual na chamada. Se o receiver guardado fosse um ponteiro, as mudanças no objeto apontado continuariam visíveis.

## Índices e limites

O índice de um array, slice ou string começa em zero e deve ser menor que o comprimento. Um índice constante inválido pode impedir a compilação. Um índice calculado fora dos limites provoca `panic` durante a execução.

Para maps, a chave ausente produz o zero value do elemento. Use `valor, ok := tabela[chave]` quando zero também for uma resposta válida.

## Recortes com dois e três limites

Na expressão `a[inicio:fim]`, o primeiro índice entra no resultado e o segundo fica de fora. O trecho compartilha o array original.

```go
var a [10]int
s1 := a[3:7]   // underlying array of s1 is array a; &s1[2] == &a[5]
s2 := s1[1:4]  // underlying array of s2 is underlying array of s1 which is array a; &s2[1] == &a[5]
s2[1] = 42     // s2[1] == s1[2] == a[5] == 42; they all refer to the same underlying array element

var s []int
s3 := s[:0]    // s3 == nil
```

Os três caminhos do exemplo chegam à sexta posição do mesmo array. Já `a[1:3:5]` cria um slice com comprimento dois e capacidade quatro. O último índice limita até onde o novo slice pode crescer antes de precisar de outro array. A forma com três limites não se aplica a strings.

## Exercício

Como selecionar os três primeiros itens de um slice e impedir que um `append` no resultado sobrescreva a quarta posição do original? Se houver pelo menos três itens, use `s[:3:3]`. Mudar diretamente uma das três posições ainda altera o original. Para isolar também essas escritas, copie os elementos.
