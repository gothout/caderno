Ao abrir um arquivo, o programa pode falhar porque o caminho não existe. Depois de abri-lo, uma consulta sobre o arquivo também pode falhar. Se cada etapa acrescentar um novo nível de indentação, a leitura da operação principal fica cansativa. O guia Effective Go propõe tratar cada erro perto da chamada que pode produzi-lo.

## Por que a chave fica na mesma linha?

No final de certas linhas, Go insere automaticamente um ponto e vírgula. Isso acontece, por exemplo, depois de um identificador, literal, parêntese de fechamento ou `return`. Se você mover a chave de abertura do bloco para a linha seguinte, a instrução pode terminar antes da hora. Mantenha a chave junto à condição.

```go
if i < f() {
    g()
}
```

Ainda usamos ponto e vírgula de forma explícita quando um `if` tem uma instrução de preparação ou quando o `for` tem três partes.

## Trate uma falha por vez

Considere uma função que recebe o nome de um arquivo e quer descobrir seu tamanho. Importe `os` para usar o exemplo.

```go
func tamanho(name string) (int64, error) {
    f, err := os.Open(name)
    if err != nil {
        return 0, err
    }
    defer f.Close()

    d, err := f.Stat()
    if err != nil {
        return 0, err
    }
    return d.Size(), nil
}
```

Na primeira declaração curta, `f` e `err` são novos. Na segunda, `d` é novo e `err` recebe o resultado da consulta no mesmo bloco. Para repetir uma atribuição sem criar nomes, use `=`. Dentro de outro bloco, um novo `err` pode encobrir o de fora. Esse efeito é chamado **shadowing**.

Quando a variável só interessa a uma verificação, o próprio `if` pode limitar seu alcance. Em `if err := validar(); err != nil { return err }`, o valor de `err` vale dentro do `if` e de um eventual `else`.

## Escolha a forma do for

O laço com início, condição e avanço atende aos casos em que o índice importa. O exemplo abaixo percorre um slice pelas duas extremidades e troca os elementos.

```go
// Reverse a
for i, j := 0, len(a)-1; i < j; i, j = i+1, j-1 {
    a[i], a[j] = a[j], a[i]
}
```

A atribuição múltipla calcula os dois valores antes de escrever nos destinos. Um `for` com apenas a condição atende a repetições enquanto ela for verdadeira. Um `for` sem condição precisa de alguma forma de saída para que a função termine.

Ao percorrer strings com `range`, a posição corresponde ao índice do primeiro byte de cada rune. Confira no exemplo original, que inclui um byte inválido.

```go
for pos, char := range "日本\x80語" { // \x80 is an illegal UTF-8 encoding
    fmt.Printf("character %#U starts at byte position %d\n", char, pos)
}
```

```text
character U+65E5 '日' starts at byte position 0
character U+672C '本' starts at byte position 3
character U+FFFD '�' starts at byte position 6
character U+8A9E '語' starts at byte position 7
```

Os dois primeiros caracteres ocupam três bytes cada. A rune de reposição no índice seis indica a sequência inválida. A leitura avança um byte e continua.

## Switch para condições e tipos

Um `switch` sem expressão avalia condições na ordem em que aparecem. O exemplo converte um dígito hexadecimal em seu valor numérico.

```go
func unhex(c byte) byte {
    switch {
    case '0' <= c && c <= '9':
        return c - '0'
    case 'a' <= c && c <= 'f':
        return c - 'a' + 10
    case 'A' <= c && c <= 'F':
        return c - 'A' + 10
    }
    return 0
}
```

Go termina o caso escolhido automaticamente. Para agrupar opções, separe valores por vírgula em um mesmo `case`. A instrução `fallthrough` permite continuar explicitamente no corpo do caso seguinte de um switch de expressões. Um `break` simples dentro do switch sai dele. Se também houver um laço externo, `break Loop` pode sair do laço marcado com `Loop:`.

Um **type switch** escolhe o caso pelo tipo guardado em uma interface. Aqui `functionOfSomeType` representa uma função do seu programa que entrega um valor desconhecido.

```go
var t interface{}
t = functionOfSomeType()
switch t := t.(type) {
default:
    fmt.Printf("unexpected type %T\n", t)     // %T prints whatever type t has
case bool:
    fmt.Printf("boolean %t\n", t)             // t has type bool
case int:
    fmt.Printf("integer %d\n", t)             // t has type int
case *bool:
    fmt.Printf("pointer to boolean %t\n", *t) // t has type *bool
case *int:
    fmt.Printf("pointer to integer %d\n", *t) // t has type *int
}
```

O `t` criado no switch tem o tipo de cada caso com uma única opção concreta. Se a entrada puder ser um ponteiro nulo, verifique `t != nil` antes de acessar `*t`.

## Resultados e defer

Uma função pode devolver o que conseguiu fazer e também um erro. Em `Read(p []byte) (n int, err error)`, `n` informa quantos bytes foram lidos. Pode haver bytes úteis mesmo quando `err` está preenchido. Dar nomes aos resultados esclarece a função de cada valor. Um `return` sem argumentos devolve os valores atuais desses nomes. Em funções longas, listar os valores explicitamente facilita a revisão.

A chamada registrada com `defer` fica para a saída da função. Seus argumentos são avaliados no momento do registro. Crie `main.go` com `package main` e `import "fmt"` e acrescente as funções do guia.

```go
func trace(s string) string {
    fmt.Println("entering:", s)
    return s
}

func un(s string) {
    fmt.Println("leaving:", s)
}

func a() {
    defer un(trace("a"))
    fmt.Println("in a")
}

func b() {
    defer un(trace("b"))
    fmt.Println("in b")
    a()
}

func main() {
    b()
}
```

```text
entering: b
in b
entering: a
in a
leaving: a
leaving: b
```

`trace("b")` é avaliada antes de executar o restante de `b`. O resultado fica guardado para `un`, chamada na saída de `b`. A função `a` completa sua entrada e saída antes da saída de `b`.

## Exercício resolvido

Que sequência este código imprime ao terminar a função em que foi colocado?

```go
for i := 0; i < 5; i++ {
    defer fmt.Printf("%d ", i)
}
```

A saída é `4 3 2 1 0`. Cada chamada guarda o valor de `i` daquele instante, e a última registrada é a primeira executada. Se um laço abrir muitos arquivos e usar `defer` para fechá-los, todos podem ficar abertos até a função terminar. Mova o trabalho de uma iteração para uma função auxiliar para que cada arquivo seja fechado ao fim daquela chamada.
