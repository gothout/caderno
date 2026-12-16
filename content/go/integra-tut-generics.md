Este tutorial apresenta os fundamentos de *generics* em Go. Com esse recurso, você pode declarar e usar funções ou tipos escritos para trabalhar com qualquer um de um conjunto de tipos fornecidos pelo código que faz a chamada.

Você vai declarar duas funções simples, sem generics, e depois reunir a mesma lógica em uma só função genérica.

Vamos passar pelas seguintes etapas.

1. Crie uma pasta para o código.
2. Adicione funções não genéricas.
3. Acrescente uma função genérica para trabalhar com vários tipos.
4. Retire os argumentos de tipo da chamada à função genérica.
5. Declare uma restrição de tipo.

**Nota** — Para ver outros tutoriais, consulte [Tutoriais](https://go.dev/doc/tutorial/).

## Pré-requisitos

- **Go.** Recomendamos usar a versão mais recente do Go para acompanhar este tutorial. Consulte as instruções em [Instalação do Go](https://go.dev/doc/install).
- **Uma ferramenta para editar o código.** Qualquer editor de texto que você já tenha serve.
- **Um terminal de comandos.** O Go funciona bem em qualquer terminal no Linux e no Mac. No Windows, você pode usar o PowerShell ou o cmd.

<a name="create_folder"></a>
## Crie uma pasta para o código

Para começar, crie uma pasta para o código que você vai escrever.

1. Abra um terminal e vá para a sua pasta pessoal.

   No Linux ou no Mac, faça assim.

   ```shell
   $ cd
   ```

   <!-- fala: Digite cê dê, sem argumentos. -->

   No Windows, faça assim.

   ```shell
   C:\> cd %HOMEPATH%
   ```

   <!-- fala: No prompt do Windows, digite cê dê, espaço, e a variável Home Path entre sinais de porcentagem. -->

   No restante do tutorial, o símbolo `$` representa o prompt do terminal. Os comandos também funcionam no Windows.

2. No terminal, crie uma pasta chamada `generics` para o código.

   ```shell
   $ mkdir generics
   $ cd generics
   ```

   <!-- fala: Use mkdir generics para criar a pasta e cê dê generics para entrar nela. -->

3. Crie um módulo para guardar o código.

   Execute o comando `go mod init` e informe o caminho do módulo do novo código.

   ```shell
   $ go mod init example/generics
   go: creating new go.mod: module example/generics
   ```

   <!-- fala: Execute go mod init example barra generics. O Go confirma a criação de um novo arquivo go ponto mod para o módulo. -->

   **Nota** — Em código de produção, você usaria um caminho de módulo mais específico para as suas necessidades. Saiba mais em [Como gerenciar dependências](https://go.dev/doc/modules/managing-dependencies).

Agora você vai acrescentar um código simples para trabalhar com maps.

<a name="non_generic_functions"></a>
## Adicione funções não genéricas

Nesta etapa, você vai acrescentar duas funções. Cada uma vai somar os valores de um map e retornar o total.

Por que declarar duas funções em vez de uma? Porque você está usando dois tipos diferentes de map. Um armazena valores `int64` e o outro, valores `float64`.

#### Escreva o código

1. No editor de texto, crie um arquivo chamado `main.go` dentro da pasta `generics`. É nele que você vai escrever o código Go.

2. No início do arquivo `main.go`, cole a declaração de pacote a seguir.

   ```go
   package main
   ```

   <!-- fala: A primeira linha é package main. -->

   Um programa executável independente, ao contrário de uma biblioteca, sempre fica no pacote `main`.

3. Logo abaixo da declaração do pacote, cole as duas declarações de função a seguir.

   ```go
   // SumInts adds together the values of m.
   func SumInts(m map[string]int64) int64 {
   	var s int64
   	for _, v := range m {
   		s += v
   	}
   	return s
   }

   // SumFloats adds together the values of m.
   func SumFloats(m map[string]float64) float64 {
   	var s float64
   	for _, v := range m {
   		s += v
   	}
   	return s
   }
   ```

   <!-- fala: A função Sum Ints recebe um map com chaves de texto e valores inteiros de sessenta e quatro bits. Declare um acumulador do mesmo tipo, que começa em zero. Percorra o map com for e range, ignore as chaves e some cada valor ao acumulador. Devolva o total. A função Sum Floats repete esse processo, mas os valores do map, o acumulador e o resultado são de ponto flutuante de sessenta e quatro bits. -->

   Veja o que você fez nesse trecho.

   - Declarou duas funções para somar os valores de um map e retornar o total.
     - `SumFloats` recebe um map com chaves `string` e valores `float64`.
     - `SumInts` recebe um map com chaves `string` e valores `int64`.

4. No início de `main.go`, abaixo da declaração do pacote, cole a função `main` a seguir. Ela inicializa os dois maps e os usa como argumentos nas chamadas às funções que você declarou na etapa anterior.

   ```go
   func main() {
   	// Initialize a map for the integer values
   	ints := map[string]int64{
   		"first":  34,
   		"second": 12,
   	}

   	// Initialize a map for the float values
   	floats := map[string]float64{
   		"first":  35.98,
   		"second": 26.99,
   	}

   	fmt.Printf("Non-Generic Sums: %v and %v\n",
   		SumInts(ints),
   		SumFloats(floats))
   }
   ```

   <!-- fala: Na função main, crie o map ints com as chaves first e second e os valores trinta e quatro e doze. Crie o map floats com as mesmas chaves e os valores trinta e cinco vírgula noventa e oito e vinte e seis vírgula noventa e nove. Com Print éfe, imprima o rótulo das somas não genéricas e dois resultados. O primeiro vem de Sum Ints aplicado a ints. O segundo vem de Sum Floats aplicado a floats. -->

   Nesse código, você fez o seguinte.

   - Inicializou um map de valores `float64` e um de valores `int64`, cada um com duas entradas.
   - Chamou as duas funções que já havia declarado para calcular a soma dos valores de cada map.
   - Imprimiu o resultado.

5. Perto do início de `main.go`, logo abaixo da declaração do pacote, importe o pacote de que você vai precisar para o código que acabou de escrever.

   As primeiras linhas devem ficar assim.

   ```go
   package main

   import "fmt"
   ```

   <!-- fala: Depois de package main, acrescente o import do pacote éfe eme tê. -->

6. Salve `main.go`.

#### Execute o código

No terminal, dentro da pasta que contém `main.go`, execute o código.

```shell
$ go run .
Non-Generic Sums: 46 and 62.97
```

<!-- fala: Execute go run, espaço, ponto. As somas não genéricas dão quarenta e seis e sessenta e dois vírgula noventa e sete. -->

Com generics, você pode escrever uma só função aqui em vez de duas. Na próxima etapa, vai acrescentar uma função genérica para maps que contenham valores inteiros ou de ponto flutuante.

<a name="add_generic_function"></a>
## Acrescente uma função genérica para trabalhar com vários tipos

Nesta seção, você vai acrescentar uma única função genérica que pode receber um map com valores inteiros ou de ponto flutuante. Na prática, ela vai substituir as duas funções que você acabou de escrever.

Para trabalhar com valores de qualquer um desses tipos, a função precisa de uma forma de declarar quais tipos aceita. Já o código que faz a chamada precisa de uma maneira de especificar se está passando um map de inteiros ou de números de ponto flutuante.

Para isso, você vai escrever uma função que declara *parâmetros de tipo* (*type parameters*) além dos parâmetros comuns de uma função. Os parâmetros de tipo tornam a função genérica e permitem trabalhar com argumentos de diferentes tipos. Para chamar a função, você vai usar *argumentos de tipo* (*type arguments*) e argumentos comuns.

Cada parâmetro de tipo tem uma *restrição de tipo* (*type constraint*), que funciona como uma espécie de metatipo do parâmetro. Cada restrição especifica os argumentos de tipo que o código pode passar para aquele parâmetro ao chamar a função.

Embora a restrição de um parâmetro de tipo normalmente represente um conjunto de tipos, na hora de compilar o parâmetro representa um único tipo, aquele que o código forneceu como argumento de tipo na chamada. Se o tipo passado não estiver entre os permitidos pela restrição, o código não compila.

Lembre que o parâmetro de tipo precisa aceitar todas as operações que o código genérico realiza com ele. Por exemplo, se a função tentasse executar operações de `string`, como acessar um elemento por índice, sobre um parâmetro de tipo cuja restrição incluísse tipos numéricos, o código não compilaria.

No código que você vai escrever agora, a restrição vai permitir tipos inteiros ou de ponto flutuante.

#### Escreva o código

1. Abaixo das duas funções que você já adicionou, cole a função genérica a seguir.

   ```go
   // SumIntsOrFloats sums the values of map m. It supports both int64 and float64
   // as types for map values.
   func SumIntsOrFloats[K comparable, V int64 | float64](m map[K]V) V {
       var s V
       for _, v := range m {
           s += v
       }
       return s
   }
   ```

   <!-- fala: A função Sum Ints Or Floats declara entre colchetes dois parâmetros de tipo. Cá tem a restrição comparable. Vê admite int sessenta e quatro ou float sessenta e quatro, separados por uma barra vertical. O argumento eme é um map com chaves do tipo cá e valores do tipo vê. O retorno também é do tipo vê. Declare o acumulador ésse com esse tipo. Use for e range para percorrer os valores de eme, some cada um deles a ésse e devolva o total. -->

   Nesse código, você fez o seguinte.

   - Declarou a função `SumIntsOrFloats` com dois parâmetros de tipo entre colchetes, `K` e `V`, e um argumento que usa esses parâmetros, `m`, do tipo `map[K]V`. A função retorna um valor do tipo `V`.
   - Especificou para o parâmetro de tipo `K` a restrição `comparable`. O Go já declara essa restrição para situações como esta. Ela permite qualquer tipo cujos valores possam ser usados como operandos dos operadores de comparação `==` e `!=`. O Go exige que as chaves de um map sejam comparáveis. Por isso, é necessário declarar `K` como `comparable` para poder usar `K` como tipo da chave na variável map. Isso também garante que o código que faz a chamada use um tipo permitido para as chaves do map.
   - Especificou para o parâmetro de tipo `V` uma restrição que é a união de dois tipos, `int64` e `float64`. A barra vertical (`|`) representa a união, o que significa que a restrição permite qualquer um dos dois. O compilador aceita os dois tipos como argumento no código que faz a chamada.
   - Indicou que o argumento `m` é do tipo `map[K]V`, em que `K` e `V` correspondem aos tipos que você já definiu nos parâmetros de tipo. Sabemos que `map[K]V` é um tipo de map válido porque `K` é comparável. Sem a declaração de que `K` é comparável, o compilador rejeitaria a referência a `map[K]V`.

2. Em `main.go`, na função `main`, depois do código que você já tem, cole o trecho abaixo.

   ```go
   fmt.Printf("Generic Sums: %v and %v\n",
   	SumIntsOrFloats[string, int64](ints),
   	SumIntsOrFloats[string, float64](floats))
   ```

   <!-- fala: Dentro de Print éfe, imprima as duas somas genéricas. Na primeira chamada de Sum Ints Or Floats, indique entre colchetes string e int sessenta e quatro, e passe ints entre parênteses. Na segunda, informe string e float sessenta e quatro, e passe floats. -->

   Veja o que você fez.

   - Chamou a função genérica que acabou de declarar, passando um dos maps criados em cada chamada.
   - Especificou argumentos de tipo, os nomes de tipos entre colchetes, para deixar claro quais tipos devem substituir os parâmetros de tipo na função chamada.

     Como você vai ver na próxima seção, muitas vezes é possível omitir os argumentos de tipo na chamada da função. Em muitos casos, o Go consegue deduzi-los a partir do seu código.

   - Imprimiu as somas que a função devolveu.

#### Execute o código

No terminal, dentro da pasta que contém `main.go`, execute o código.

```shell
$ go run .
Non-Generic Sums: 46 and 62.97
Generic Sums: 46 and 62.97
```

<!-- fala: Digite go run, espaço, ponto. A saída mostra as somas não genéricas e depois as genéricas. Nos dois casos, os resultados são quarenta e seis e sessenta e dois vírgula noventa e sete. -->

Para executar seu código, em cada chamada o compilador substituiu os parâmetros de tipo pelos tipos concretos que você especificou naquela chamada.

Quando chamou a função genérica, você indicou argumentos de tipo que disseram ao compilador quais tipos usar no lugar dos parâmetros de tipo da função. Como veremos a seguir, em muitos casos você pode omitir esses argumentos, pois o compilador é capaz de deduzi-los.

<a name="remove_type_arguments"></a>
## Retire os argumentos de tipo da chamada à função genérica

Nesta seção, você vai acrescentar uma versão modificada da chamada à função genérica. É uma pequena alteração para simplificar o código que faz a chamada. Você vai remover os argumentos de tipo, que são dispensáveis neste caso.

É possível omitir argumentos de tipo na chamada quando o compilador do Go consegue deduzir os tipos que você quer usar. O compilador infere os argumentos de tipo a partir dos tipos dos argumentos comuns da função.

Isso nem sempre é possível. Por exemplo, se precisasse chamar uma função genérica que não recebesse argumentos comuns, você teria de incluir os argumentos de tipo na chamada.

#### Escreva o código

- Em `main.go`, na função `main`, abaixo do código que você já tem, cole o trecho a seguir.

  ```go
  fmt.Printf("Generic Sums, type parameters inferred: %v and %v\n",
  	SumIntsOrFloats(ints),
  	SumIntsOrFloats(floats))
  ```

  <!-- fala: Use Print éfe para mostrar os resultados da função genérica com tipos inferidos. Chame Sum Ints Or Floats primeiro com ints e depois com floats, dessa vez sem os colchetes nem os nomes dos tipos. -->

  Veja o que mudou.

  - Você chamou a função genérica sem passar os argumentos de tipo.

#### Execute o código

No terminal, dentro da pasta que contém `main.go`, execute o código.

```shell
$ go run .
Non-Generic Sums: 46 and 62.97
Generic Sums: 46 and 62.97
Generic Sums, type parameters inferred: 46 and 62.97
```

<!-- fala: Execute go run, espaço, ponto. Agora aparecem três linhas. A primeira traz as somas sem generics. A segunda usa argumentos de tipo explícitos e a terceira usa inferência. As três mostram quarenta e seis e sessenta e dois vírgula noventa e sete. -->

Agora você vai simplificar ainda mais a função. Vamos reunir a união de inteiros e números de ponto flutuante em uma restrição de tipo que você poderá reutilizar em outros trechos de código.

<a name="declare_type_constraint"></a>
## Declare uma restrição de tipo

Nesta última seção, você vai mover a restrição definida anteriormente para uma interface própria. Assim, poderá reaproveitá-la em vários lugares. Declarar as restrições dessa forma ajuda a simplificar o código, especialmente quando uma restrição é mais complexa.

Você declara uma *restrição de tipo* como uma interface. A restrição aceita qualquer tipo que implemente essa interface. Imagine que você declare uma interface de restrição com três métodos e a use com um parâmetro de tipo em uma função genérica. Nesse caso, os argumentos de tipo que você passar ao chamar a função precisarão ter os três métodos.

Interfaces usadas como restrições também podem mencionar tipos específicos, como você vai ver nesta seção.

#### Escreva o código

1. Logo acima de `main`, imediatamente depois dos imports, cole o código a seguir para declarar uma restrição de tipo.

   ```go
   type Number interface {
       int64 | float64
   }
   ```

   <!-- fala: Declare Number como uma interface. Dentro das chaves, escreva int sessenta e quatro, barra vertical, float sessenta e quatro. -->

   Com esse código, você fez o seguinte.

   - Declarou o tipo de interface `Number` para usá-lo como restrição de tipo.
   - Declarou a união de `int64` e `float64` dentro da interface.

     Na prática, você está transferindo a união da declaração da função para uma nova restrição de tipo. Assim, quando quiser limitar um parâmetro de tipo a `int64` ou `float64`, poderá usar a restrição `Number` em vez de escrever `int64 | float64`.

2. Abaixo das funções que você já tem, cole a função genérica `SumNumbers` a seguir.

   ```go
   // SumNumbers sums the values of map m. It supports both integers
   // and floats as map values.
   func SumNumbers[K comparable, V Number](m map[K]V) V {
       var s V
       for _, v := range m {
           s += v
       }
       return s
   }
   ```

   <!-- fala: Na função Sum Numbers, o tipo da chave cá continua com a restrição comparable. O tipo do valor vê agora usa a interface Number. A função recebe o map de cá para vê e retorna um valor do tipo vê. Declare o acumulador com esse tipo, percorra o map com range, some os valores e devolva a soma. -->

   Observe o que fez aqui.

   - Declarou uma função genérica com a mesma lógica da função genérica anterior, mas com o novo tipo de interface no lugar da união como restrição de tipo. Como antes, você usa os parâmetros de tipo para definir o tipo do argumento e o do retorno.

3. Em `main.go`, na função `main`, depois do código que você já tem, cole o trecho a seguir.

   ```go
   fmt.Printf("Generic Sums with Constraint: %v and %v\n",
   	SumNumbers(ints),
   	SumNumbers(floats))
   ```

   <!-- fala: Com Print éfe, imprima os resultados de Sum Numbers de ints e de Sum Numbers de floats. Use o rótulo que indica as somas genéricas com a nova restrição. -->

   Esta é a mudança.

   - Você chama `SumNumbers` com cada map e imprime a soma dos valores de cada um.

     Assim como na seção anterior, você omite os argumentos de tipo, os nomes entre colchetes, nas chamadas à função genérica. O compilador do Go pode deduzir os argumentos de tipo com base nos outros argumentos.

#### Execute o código

No terminal, dentro da pasta que contém `main.go`, execute o código.

```shell
$ go run .
Non-Generic Sums: 46 and 62.97
Generic Sums: 46 and 62.97
Generic Sums, type parameters inferred: 46 and 62.97
Generic Sums with Constraint: 46 and 62.97
```

<!-- fala: Digite go run, espaço, ponto. A quarta linha mostra as somas genéricas com a restrição Number. Ela confirma os mesmos resultados das três primeiras linhas, quarenta e seis e sessenta e dois vírgula noventa e sete. -->

<a name="conclusion"></a>
## Conclusão

Muito bem! Você acaba de conhecer os fundamentos de generics em Go.

Veja algumas sugestões do que estudar agora.

- O [Tour de Go](https://go.dev/tour/) é uma ótima introdução passo a passo aos fundamentos da linguagem.
- Você vai encontrar boas práticas úteis de Go em [Effective Go](https://go.dev/doc/effective_go) e em [Como escrever código Go](https://go.dev/doc/code).

<a name="completed_code"></a>
## Código completo

Você pode executar este programa no [Go Playground](https://go.dev/play/p/apNmfVwogK0). Quando estiver no Playground, basta clicar no botão **Run**.

```go
package main

import "fmt"

type Number interface {
	int64 | float64
}

func main() {
	// Initialize a map for the integer values
	ints := map[string]int64{
		"first": 34,
		"second": 12,
	}

	// Initialize a map for the float values
	floats := map[string]float64{
		"first": 35.98,
		"second": 26.99,
	}

	fmt.Printf("Non-Generic Sums: %v and %v\n",
		SumInts(ints),
		SumFloats(floats))

	fmt.Printf("Generic Sums: %v and %v\n",
		SumIntsOrFloats[string, int64](ints),
		SumIntsOrFloats[string, float64](floats))

	fmt.Printf("Generic Sums, type parameters inferred: %v and %v\n",
		SumIntsOrFloats(ints),
		SumIntsOrFloats(floats))

	fmt.Printf("Generic Sums with Constraint: %v and %v\n",
		SumNumbers(ints),
		SumNumbers(floats))
}

// SumInts adds together the values of m.
func SumInts(m map[string]int64) int64 {
	var s int64
	for _, v := range m {
		s += v
	}
	return s
}

// SumFloats adds together the values of m.
func SumFloats(m map[string]float64) float64 {
	var s float64
	for _, v := range m {
		s += v
	}
	return s
}

// SumIntsOrFloats sums the values of map m. It supports both floats and integers
// as map values.
func SumIntsOrFloats[K comparable, V int64 | float64](m map[K]V) V {
	var s V
	for _, v := range m {
		s += v
	}
	return s
}

// SumNumbers sums the values of map m. It supports both integers
// and floats as map values.
func SumNumbers[K comparable, V Number](m map[K]V) V {
	var s V
	for _, v := range m {
		s += v
	}
	return s
}
```

<!-- fala: Juntando todas as peças, temos o pacote main, o import de éfe eme tê e a interface Number, que reúne int sessenta e quatro e float sessenta e quatro. A função main cria o map ints com trinta e quatro e doze e o map floats com trinta e cinco vírgula noventa e oito e vinte e seis vírgula noventa e nove. Em seguida, imprime os resultados de quatro maneiras. Primeiro com as funções independentes Sum Ints e Sum Floats. Depois com Sum Ints Or Floats e os dois argumentos de tipo explícitos, seguida da mesma função com inferência de tipos. Por último, com Sum Numbers e a restrição Number. As funções de soma usam um acumulador inicialmente zerado, percorrem os valores com range, somam cada valor e devolvem o total. As duas genéricas usam uma chave comparável. Uma expressa a união dos tipos na própria assinatura e a outra usa o nome Number. -->
