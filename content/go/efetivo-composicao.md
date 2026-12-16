Uma tarefa de importação precisa registrar mensagens com a indicação de qual comando está em andamento. Já existe um tipo para escrever logs, `log.Logger`. Como aproveitar o que ele faz e, ao mesmo tempo, dar uma identidade à tarefa? Vamos combinar tipos existentes. Primeiro, vale entender por que o caractere `_` aparece em tantos exemplos de interfaces.

## Descarte um resultado de propósito

O **blank identifier** é escrito como `_`. Use-o quando uma expressão fornece vários resultados e um deles realmente não interessa. Para perguntar se um caminho existe, por exemplo, podemos consultar `os.Stat` e examinar o erro. Importe `errors`, `fmt` e `os` para experimentar o trecho em uma função que recebe `path string`.

```go
if _, err := os.Stat(path); errors.Is(err, os.ErrNotExist) {
    fmt.Println("caminho inexistente")
} else if err != nil {
    fmt.Println("falha na consulta", err)
} else {
    fmt.Println("caminho encontrado")
}
```

O valor descartado teria tamanho, modo e outros atributos do arquivo. Aqui só nos interessa o resultado da consulta. Ignorar o erro e usar esses atributos seria perigoso. Uma operação que falhou pode devolver uma interface vazia de valor, com `nil` no lugar das informações do arquivo.

O compilador também acusa imports e variáveis locais sem uso. Durante uma investigação, `_ = resultado` pode marcar um resultado que você vai inspecionar depois. Antes de encerrar a alteração, retire o código temporário ou passe a usar o valor de verdade.

## Dois usos no nível do package

Um **side effect** é uma ação que ocorre além do resultado retornado. Um import como `import _ "github.com/go-sql-driver/mysql"` inicializa o driver e permite que ele se registre em `database/sql`. Esse formato serve quando o programa precisa do registro e não chama nada pelo nome do package. Na [aula de banco](database-access.md), usamos o import comum porque chamamos `mysql.NewConfig`.

Outra aplicação é pedir ao compilador que confira uma interface. Se você ainda tem o programa `ByteSlice` da aula anterior, importe `io` e coloque esta linha junto à declaração do tipo.

```go
var _ io.Writer = (*ByteSlice)(nil)
```

O lado direito é um ponteiro nulo do tipo `*ByteSlice`. A atribuição só compila se esse tipo oferecer os métodos de `io.Writer`. Nenhuma chamada a `Write` é feita. O teste é útil quando uma mudança de assinatura poderia passar despercebida até outra aplicação tentar usar o tipo.

## Uma interface formada por outras

O termo **embedding** descreve a inclusão de um tipo em outro nos casos permitidos pela linguagem. O guia mostra primeiro duas interfaces pequenas.

```go
type Reader interface {
    Read(p []byte) (n int, err error)
}

type Writer interface {
    Write(p []byte) (n int, err error)
}
```

Agora podemos exigir os dois comportamentos em uma única interface.

```go
// ReadWriter is the interface that combines the Reader and Writer interfaces.
type ReadWriter interface {
    Reader
    Writer
}
```

Um valor que já oferece `Read` e `Write` com essas assinaturas também satisfaz `ReadWriter`. Quem precisa somente de leitura pode continuar pedindo um `Reader`. A escolha da menor interface necessária facilita testes com implementações simples.

## Embedding em uma struct

Em uma struct, um campo declarado só pelo tipo disponibiliza seus métodos por meio do valor externo. É a chamada **method promotion**. Em `bufio.ReadWriter`, por exemplo, um leitor e um escritor ficam reunidos na mesma estrutura. Nosso programa vai fazer isso com um logger.

```go
package main

import (
    "fmt"
    "log"
    "os"
)

type Job struct {
    Command string
    *log.Logger
}

func NewJob(command string, logger *log.Logger) *Job {
    return &Job{command, logger}
}

func (job *Job) Printf(format string, args ...any) {
    job.Logger.Printf("%q: %s", job.Command, fmt.Sprintf(format, args...))
}

func main() {
    logger := log.New(os.Stdout, "Job: ", 0)
    job := NewJob("importar", logger)
    job.Println("início")
    job.Printf("%d discos", 4)
}
```

`job.Println` usa o método promovido de `*log.Logger`. Para `Printf`, o Go encontra primeiro o método definido em `*Job`. Dentro dele, `job.Logger.Printf` escolhe o método do logger, evitando chamar de novo o próprio método.

## Exercício resolvido

Antes de executar, preveja qual linha inclui o nome do comando.

```text
Job: início
Job: "importar": 4 discos
```

Troque a última chamada por `job.Logger.Printf("%d discos", 4)`. O nome do comando desaparece porque a chamada foi diretamente ao campo. Se dois campos incorporados oferecerem o mesmo método na mesma profundidade, o seletor curto pode ficar ambíguo. Prefira o caminho explícito até o campo desejado.
