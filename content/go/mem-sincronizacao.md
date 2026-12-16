Para conferir uma interação entre goroutines, escreva a operação que publica o resultado e a operação que permite consumi-lo. Se não conseguir indicar as duas, pode estar contando com uma coincidência de tempo.

## Inicialização e início de tarefas

Um pacote importado termina sua inicialização antes de o pacote que o importa começar a sua. As funções de inicialização terminam antes da entrada em `main.main`. Uma goroutine iniciada por uma função `init`, porém, pode continuar executando depois que essa função retorna.

A instrução `go` acontece antes de a nova goroutine começar. Por isso, um valor preparado antes da criação pode ser lido na tarefa, desde que a aplicação não continue alterando esse valor sem proteção.

O fim de uma goroutine, sozinho, não avisa as demais. Para aguardar o resultado, use uma forma explícita de comunicação.

## Channels com e sem buffer

O **buffer** é o espaço do channel para valores que ainda não foram consumidos. Um envio se sincroniza antes de terminar o recebimento correspondente. Quando se fecha um canal, o fechamento precede a leitura que recebe o valor zero por causa desse fechamento. Valores que ainda estavam no buffer são lidos antes do sinal de fim.

Em um canal sem buffer também vale a direção inversa entre o recebimento e o fim do envio correspondente. Isso permite o encontro entre remetente e destinatário.

```go
pronto := make(chan struct{})
var texto string
go func() {
    texto = "lido"
    <-pronto
}()
pronto <- struct{}{}
fmt.Println(texto)
```

Aqui a goroutine escreve e **recebe** o sinal. O envio em `main` só termina quando existe um receptor. Se o canal ganhar capacidade 1, o primeiro envio poderá terminar antes de o receptor começar. A impressão perderá a garantia.

Com capacidade `C`, o recebimento de número `k` precede o fim do envio de número `k+C`. Uma aplicação prática é reservar espaço em um canal antes de começar um trabalho e liberar esse espaço ao terminar. Esse padrão limita a quantidade de trabalhos ativos.

## Mutex e leitores

Uma **mutex** é uma trava para acesso exclusivo. Ao proteger o estado com `sync.Mutex`, a liberação da trava ocorre antes de um travamento posterior bem-sucedido da mesma trava. Todo acesso ao estado compartilhado precisa obedecer ao acordo, inclusive as leituras.

```go
type Contador struct {
    mu sync.Mutex
    n  int
}

func (c *Contador) Somar() {
    c.mu.Lock()
    defer c.mu.Unlock()
    c.n++
}

func (c *Contador) Valor() int {
    c.mu.Lock()
    defer c.mu.Unlock()
    return c.n
}
```

O exemplo do manual usa uma trava para garantir a leitura de uma mensagem. A função `main` adquire a trava, cria `f` e tenta adquiri-la novamente. A segunda aquisição aguarda a liberação feita em `f` depois da escrita de `a`. Uma mutex em Go pode ser liberada por uma goroutine diferente da que a travou.

```go
var l sync.Mutex
var a string

func f() {
	a = "hello, world"
	l.Unlock()
}

func main() {
	l.Lock()
	go f()
	l.Lock()
	print(a)
}
```

Uma `sync.RWMutex` permite várias leituras simultâneas entre escritas exclusivas. Cada leitura protegida se encaixa depois de uma escrita liberada e antes do próximo escritor obter a trava. Um `TryLock` bem-sucedido oferece a garantia da aquisição. Uma tentativa que falha não autoriza ler os dados.

## Outras formas de publicar um resultado

- `sync.Once.Do` garante que a execução única da função termine antes do retorno das chamadas a `Do` para aquela instância.
- As operações de `sync/atomic` se comportam como uma sequência consistente. Quando uma operação observa o efeito da outra, existe uma relação de sincronização. Atualizar dois campos atômicos separadamente não torna o conjunto uma transação.
- `sync.WaitGroup` permite esperar um grupo de trabalhos. As chamadas de conclusão que liberam a espera tornam os respectivos resultados disponíveis depois do retorno de `Wait`.
- Uma chamada a `runtime.SetFinalizer` precede a eventual execução do finalizador registrado. O momento dessa execução é incerto. Use `Close` para liberar recursos que precisam de prazo definido.

## Exercício

Quem deve proteger `n` se uma função de relatório for criada fora do tipo?

O relatório deve chamar `Valor()`. Ler `c.n` diretamente ignoraria a trava usada por `Somar`. Se o relatório precisar de vários campos consistentes entre si, devolva uma cópia de todos eles sob uma única aquisição da trava.
