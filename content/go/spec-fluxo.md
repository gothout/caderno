Ao revisar uma função, tente marcar três coisas. Qual é a próxima instrução? Qual condição pode mudar esse caminho? Que trabalho continua pendente quando a função retorna?

## If, switch e type switch

`if` exige uma expressão booleana e pode começar com uma instrução curta. A variável declarada nela fica disponível também para o `else`.

O `switch` de expressão avalia a expressão principal uma vez e procura o primeiro caso compatível. Sem expressão explícita, o valor procurado é `true`. O `default` é usado quando nenhum caso corresponde, mesmo se estiver no início do bloco.

```go
switch tag {
default: s3()
case 0, 1, 2, 3: s1()
case 4, 5, 6, 7: s2()
}

switch x := f(); {  // missing switch expression means "true"
case x < 0: return -x
default: return x
}

switch {
case x < y: f1()
case x < z: f2()
case x == 4: f3()
}
```

A execução normalmente termina no final do caso escolhido. `fallthrough` manda continuar no corpo do caso seguinte sem testar aquela condição. Só pode aparecer ao final de um caso não final de um switch de expressão.

O **type switch** escolhe pelo tipo dinâmico de uma interface. A forma `switch v := x.(type)` permite usar `v` no corpo de cada caso. Em um caso com um único tipo, `v` ganha esse tipo. A alternativa `case nil` trata uma interface sem valor dinâmico.

## For e range

A construção `for` pode ter uma condição, três componentes separados por ponto e vírgula ou nenhum componente. Na forma `range`, a origem determina o que recebemos.

- Em arrays e slices, recebemos o índice e uma cópia do elemento.
- Em strings, recebemos a posição em bytes e a rune decodificada.
- Em maps, recebemos chave e valor sem garantia de ordem.
- Em channels, cada volta recebe um valor até que o channel esteja fechado e vazio.
- Desde Go 1.22, `range n` produz os inteiros de zero até antes de `n`.
- Desde Go 1.23, uma função iteradora pode receber uma função `yield`. Cada chamada desta fornece os valores da próxima volta. Se ela retornar falso, o iterador precisa parar de chamá-la.

Observe a captura de variáveis neste exemplo.

```go
var prints []func()
for i := 0; i < 5; i++ {
	prints = append(prints, func() { println(i) })
	i++
}
for _, p := range prints {
	p()
}
```

Com a semântica do Go 1.22 em diante, o índice criado pelo próprio `for` tem uma instância por volta. O incremento dentro do corpo explica a saída 1, 3 e 5. Com uma variável existente reaproveitada por `=`, as funções podem compartilhar a mesma variável.

## Tarefas e comunicação

`go f(x)` avalia a função e os argumentos antes de iniciar a chamada em outra goroutine. O retorno é descartado. O `select` escolhe uma das operações de channel que podem prosseguir. Se várias estiverem prontas, a escolha é pseudoaleatória uniforme. Sem operação disponível ele aguarda, a menos que haja `default`.

## Desvios e retorno

`break` sai do laço, switch ou select. `continue` avança para a próxima iteração de um laço. Um label pode indicar qual laço externo será afetado.

```go
RowLoop:
	for y, row := range rows {
		for x, data := range row {
			if data == endOfRow {
				continue RowLoop
			}
			row[x] = data + bias(x, y)
		}
	}
```

No exemplo, ao encontrar `endOfRow`, o código pula para a próxima linha. Um `continue` sem label avançaria apenas no laço menor. `goto` permite ir a um rótulo na mesma função com restrições. Não é possível entrar em outro bloco ou pular a criação de uma variável que passaria a estar no escopo.

`return` fornece os resultados. As chamadas registradas com `defer` rodam em ordem inversa antes da saída efetiva da função. Os argumentos de cada chamada adiada são avaliados quando ela é registrada.

## Desafio

Se uma função registra `defer fmt.Println(1)` e depois `defer fmt.Println(2)`, qual número aparece primeiro? Dois. Antes de concluir a função, Go executa primeiro a última chamada adiada.
