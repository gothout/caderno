Um teste passou cem vezes. Na execução seguinte, o total de sessões veio incompleto. Antes de acrescentar esperas, procure acessos ao mesmo dado e identifique qual operação garante que uma tarefa terminou antes da outra.

## Uma variável de aviso também é um dado

Este trecho contém uma corrida proposital. Leia-o para achar o erro.

```go
var pronto bool
var total int

go func() {
    total = 40
    pronto = true
}()

for !pronto {
}
fmt.Println(total)
```

A espera ocupada lê `pronto` sem nenhuma sincronização com a escrita. Não há garantia de que o laço termine. Mesmo se ele terminar em uma execução, esse resultado não prova que a publicação de `total` esteja correta.

É possível eliminar as duas variáveis compartilhadas.

```go
resultado := make(chan int)
go func() {
    resultado <- 40
}()
fmt.Println(<-resultado)
```

## A primeira leitura já importa

Outro erro aparece quando um programa lê um ponteiro para saber se precisa adquirir uma trava. Se diferentes goroutines podem alterar o ponteiro, a leitura anterior à trava já está exposta. Repetir a verificação dentro da região protegida não corrige o primeiro acesso.

Para um cálculo feito uma única vez, coloque a criação e a publicação no mesmo `sync.Once`.

```go
var umaVez sync.Once
var tabela map[string]int

func minutos(nome string) int {
    umaVez.Do(func() {
        tabela = map[string]int{"Go": 30, "HTML": 20}
    })
    return tabela[nome]
}
```

Esse exemplo pressupõe que ninguém altere o map depois da inicialização. Para uma tabela editável, use sincronização também nas mudanças.

## O que o compilador precisa preservar

Uma otimização que parece útil para uma única tarefa pode alterar o resultado de um programa concorrente. Por exemplo, se uma atribuição só ocorre dentro de um `if`, movê-la para antes da condição e restaurar o valor depois poderia introduzir uma escrita observável em um caminho que nunca escrevia. Transformações que introduzam corridas em um programa corretamente sincronizado são inválidas.

Também não se pode supor que todo laço termine, repetir uma leitura compartilhada como se ela sempre devolvesse o mesmo valor ou inventar um valor sem uma escrita que o justifique. A referência discute esses limites para quem implementa compiladores. Para quem desenvolve aplicações, a estratégia mais segura é expressar a ordem requerida no próprio programa.

## Diagnóstico na prática

```bash
go test -race ./...
go test -race -count=20 ./...
```

O relatório costuma incluir duas pilhas. Localize o ponto da escrita, o ponto da outra leitura ou escrita e o lugar em que cada goroutine foi criada. O detector observa apenas caminhos executados durante o teste em uma plataforma compatível.

## Exercício e solução

Um teste de busca no cache sempre passa porque só chama a função em sequência. Como aproximá-lo do uso real?

Inicie várias goroutines no mesmo teste, use uma barreira comum para liberar as chamadas, aguarde todas com `WaitGroup` e confira a quantidade de inicializações. Rode esse teste com `-race`. Se a correção exigir que apenas uma chamada inicialize o valor, use `sync.Once` ou uma região protegida que cubra a verificação e a escrita.
