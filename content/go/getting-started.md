Você vai montar um programa, executar e depois acrescentar uma mensagem vinda de outro projeto. O importante é conseguir explicar de onde saiu cada linha exibida no terminal.

## Prepare um lugar para o programa

Se ainda não conseguiu executar `go version`, volte à aula de [instalação](instalacao.md). Abra uma pasta de estudos no terminal e execute os comandos abaixo. Guarde o exemplo em uma pasta separada do projeto de saudações, que virá mais tarde.

```bash
mkdir hello
cd hello
go mod init example/hello
```

Um **module** é um conjunto de pacotes que são mantidos e versionados juntos. O último comando cria `go.mod` e registra o nome que você escolheu. Neste primeiro exercício, o caminho é local.

## Escreva o arquivo hello.go

```go
package main

import "fmt"

func main() {
    fmt.Println("Hello, World!")
}
```

Um **package** reúne código que pertence à mesma unidade. `package main` identifica o pacote executável. `import` traz o pacote `fmt` da biblioteca padrão, que já veio com o Go. A função `main` é o ponto de entrada. A chamada `fmt.Println` imprime os argumentos e encerra a linha.

```bash
go run .
```

O ponto indica o pacote da pasta atual. A ferramenta compila e executa o programa. Você deve ler `Hello, World!` no terminal. Se houver erro sobre duas funções `main`, veja se a pasta contém outro exercício salvo em um arquivo Go.

## Busque uma função que já existe

Abra [rsc.io/quote](https://pkg.go.dev/rsc.io/quote) e localize a função `Go`. Sua assinatura informa que não recebe argumentos e devolve uma string, um valor de texto. Substitua o conteúdo do arquivo.

```go
package main

import "fmt"
import "rsc.io/quote"

func main() {
    fmt.Println(quote.Go())
}
```

Agora há um **import** externo. O compilador precisa localizar esse pacote. Com acesso à internet, rode os comandos abaixo.

```bash
go mod tidy
go run .
```

O primeiro comando encontra as dependências necessárias e atualiza os arquivos do módulo. Consulte `go.mod` para ver a versão usada e `go.sum` para encontrar os registros que permitem verificar a integridade das dependências.

O programa imprime uma frase em inglês sobre comunicação entre tarefas. A ideia é transmitir dados entre partes do programa em vez de fazer todas modificarem o mesmo estado sem coordenação. A aula de [channels](tour-canais.md) demonstra o princípio.

## Experimento com resposta

Troque `quote.Go()` por `quote.Hello()`. Onde procurar o que ela faz? Na documentação do pacote, observe o retorno da função e os exemplos. Para consultar no terminal, use `go doc rsc.io/quote.Hello`. Salve e execute de novo. Você reaproveitou uma biblioteca sem copiar o código dela para o seu arquivo.
