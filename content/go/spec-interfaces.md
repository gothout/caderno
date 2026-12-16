Imagine que um leitor possa abrir capítulos vindos de um arquivo, de uma requisição ou de dados na memória. Para quem consome os bytes, importa saber como ler. Uma **interface** descreve esse contrato.

## Métodos e composição

A especificação mostra uma interface com três operações.

```go
// A simple File interface.
interface {
	Read([]byte) (int, error)
	Write([]byte) (int, error)
	Close() error
}
```

Um tipo que ofereça os métodos com as assinaturas exigidas pode ser usado onde essa interface for esperada. A implementação é implícita. Não existe uma declaração separada de adesão ao contrato.

Ao incorporar interfaces, reúna os métodos necessários. Observe as duas ocorrências de `Close`.

```go
type Reader interface {
	Read(p []byte) (n int, err error)
	Close() error
}

type Writer interface {
	Write(p []byte) (n int, err error)
	Close() error
}

// ReadWriter's methods are Read, Write, and Close.
type ReadWriter interface {
	Reader  // includes methods of Reader in ReadWriter's method set
	Writer  // includes methods of Writer in ReadWriter's method set
}
```

A assinatura é a mesma, portanto há apenas uma exigência de `Close` no contrato final. Assinaturas incompatíveis para o mesmo nome impediriam a composição.

## Type sets e generics

O **type set** é o conjunto de tipos que satisfaz a interface. A interface vazia, escrita como `any`, aceita todo tipo. Uma interface com métodos aceita os tipos que apresentam esses métodos.

Uma interface geral também pode servir de **constraint**, uma restrição para os argumentos de tipo de uma função genérica.

```go
// The Float interface represents all floating-point types
// (including any named types whose underlying types are
// either float32 or float64).
type Float interface {
	~float32 | ~float64
}
```

O sinal `~` admite também tipos definidos sobre o tipo indicado. A barra vertical reúne alternativas. Assim, `type Preco float64` satisfaz `Float`. Como `Float` contém termos de tipos além de métodos, ela é destinada a restrições e não pode ser usada como o tipo de uma variável comum.

## Map e busca por chave

Um **map** associa chaves a valores. A chave precisa admitir igualdade. Strings e inteiros funcionam. Slices não podem ser chaves diretas. Se a chave tiver um tipo de interface e você inserir um valor dinâmico não comparável, pode ocorrer `panic`.

```go
make(map[string]int)
make(map[string]int, 100)
```

O segundo argumento sugere o tamanho inicial. Ele não limita a quantidade de chaves. Ler de um map nulo devolve o valor zero do elemento. Escrever nele exige inicialização prévia.

## Direção de um channel

Um **channel** permite enviar e receber valores entre goroutines. Restringir a direção explicita o que cada função pode fazer.

```go
chan T          // can be used to send and receive values of type T
chan<- float64  // can only be used to send float64s
<-chan int      // can only be used to receive ints
```

Um channel sem buffer exige o encontro entre remetente e destinatário. Com buffer, o envio pode terminar assim que houver espaço. Uma operação de envio ou recebimento em um channel nulo fica bloqueada indefinidamente.

## Exercício com solução

Qual parâmetro dar a uma função que apenas publica nomes de aulas? Use `saida chan<- string`. O compilador impedirá essa função de receber valores de `saida`. Para o leitor, use `entrada <-chan string`.
