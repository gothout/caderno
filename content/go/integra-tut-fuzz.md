Este tutorial apresenta os fundamentos do *fuzzing* em Go. No fuzzing, o teste recebe dados gerados aleatoriamente para tentar encontrar vulnerabilidades ou entradas que provoquem falhas na execução. Alguns exemplos de vulnerabilidades que o fuzzing pode revelar são injeção de SQL, estouro de buffer, negação de serviço e cross-site scripting.

Neste tutorial, você vai escrever um *fuzz test* para uma função simples, executar o comando `go`, depurar o código e corrigir os problemas encontrados.

Para consultar os termos usados ao longo do tutorial, veja o [glossário de fuzzing em Go](https://go.dev/security/fuzz/#glossary).

Vamos passar pelas seguintes etapas.

1. [Crie uma pasta para o código.](https://go.dev/doc/tutorial/fuzz#create_folder)
2. [Adicione o código a testar.](https://go.dev/doc/tutorial/fuzz#code_to_test)
3. [Acrescente um teste unitário.](https://go.dev/doc/tutorial/fuzz#unit_test)
4. [Acrescente um fuzz test.](https://go.dev/doc/tutorial/fuzz#fuzz_test)
5. [Corrija dois bugs.](https://go.dev/doc/tutorial/fuzz#fix_invalid_string_error)
6. [Explore outros recursos.](https://go.dev/doc/tutorial/fuzz#conclusion)

**Nota** — Para ver outros tutoriais, consulte [Tutoriais](https://go.dev/doc/tutorial/).

**Nota** — Atualmente, o fuzzing em Go aceita um subconjunto dos tipos nativos. A lista está na [documentação de fuzzing do Go](https://go.dev/security/fuzz/#requirements). Há planos de incluir outros tipos nativos no futuro.

## Pré-requisitos

- **Go.** Recomendamos usar a versão mais recente do Go para acompanhar este tutorial. Veja as instruções em [Instalação do Go](https://go.dev/doc/install).
- **Uma ferramenta para editar o código.** Qualquer editor de texto que você já tenha serve.
- **Um terminal de comandos.** O Go funciona bem em qualquer terminal no Linux e no Mac. No Windows, você pode usar o PowerShell ou o cmd.
- **Um ambiente compatível com fuzzing.** O fuzzing do Go com instrumentação de cobertura está disponível, na versão descrita por este tutorial, apenas nas arquiteturas AMD64 e ARM64.

<a name="create_folder"></a>
## Crie uma pasta para o código

Para começar, crie uma pasta para o código que você vai escrever.

1. Abra um terminal e vá para sua pasta pessoal.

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

2. No terminal, crie uma pasta chamada `fuzz` para o código.

   ```shell
   $ mkdir fuzz
   $ cd fuzz
   ```

   <!-- fala: Use mkdir fuzz para criar a pasta e cê dê fuzz para entrar nela. -->

3. Crie um módulo para guardar o código.

   Execute o comando `go mod init` e informe o caminho do módulo do novo código.

   ```shell
   $ go mod init example/fuzz
   go: creating new go.mod: module example/fuzz
   ```

   <!-- fala: Execute go mod init example barra fuzz. O Go informa que criou um novo arquivo go ponto mod para esse módulo. -->

   **Nota** — Em código de produção, você usaria um caminho de módulo mais específico para suas necessidades. Saiba mais em [Como gerenciar dependências](https://go.dev/doc/modules/managing-dependencies).

A seguir, você vai acrescentar uma função simples para inverter uma string. Mais adiante, vamos testá-la com fuzzing.

<a name="code_to_test"></a>
## Adicione o código a testar

Nesta etapa, você vai adicionar uma função para inverter uma string.

### Escreva o código

1. No editor de texto, crie um arquivo chamado `main.go` na pasta `fuzz`.

2. No início de `main.go`, cole a declaração de pacote a seguir.

   ```go
   package main
   ```

   <!-- fala: A primeira linha é package main. -->

   Um programa executável independente, ao contrário de uma biblioteca, sempre fica no pacote `main`.

3. Abaixo da declaração do pacote, cole a declaração de função a seguir.

   ```go
   func Reverse(s string) string {
       b := []byte(s)
       for i, j := 0, len(b)-1; i < len(b)/2; i, j = i+1, j-1 {
           b[i], b[j] = b[j], b[i]
       }
       return string(b)
   }
   ```

   <!-- fala: A função Reverse recebe uma string e devolve outra. Primeiro, converta a entrada em um slice de bytes. Inicie o índice i em zero e o índice jota na última posição. Enquanto i for menor que a metade do tamanho do slice, troque os bytes nas duas posições. Avance i e recue jota a cada volta. No fim, converta o slice de volta em string e retorne o resultado. -->

   Essa função recebe uma `string`, percorre um `byte` de cada vez e, ao final, devolve a string invertida.

   *Nota* — O código é inspirado na função `stringutil.Reverse` de `golang.org/x/example`.

4. No início de `main.go`, abaixo da declaração do pacote, cole a função `main` a seguir para inicializar uma string, invertê-la, mostrar a saída e repetir a operação.

   ```go
   func main() {
       input := "The quick brown fox jumped over the lazy dog"
       rev := Reverse(input)
       doubleRev := Reverse(rev)
       fmt.Printf("original: %q\n", input)
       fmt.Printf("reversed: %q\n", rev)
       fmt.Printf("reversed again: %q\n", doubleRev)
   }
   ```

   <!-- fala: Use como entrada a frase em inglês The quick brown fox jumped over the lazy dog. Guarde a primeira inversão em rev e a inversão de rev em double Rev. Use três chamadas a Print éfe para imprimir a entrada original, a string invertida e o resultado de inverter outra vez, todos entre aspas. -->

   Essa função executa algumas chamadas a `Reverse` e imprime a saída no terminal. Isso ajuda a observar o código funcionando e pode ser útil na depuração.

5. A função `main` usa o pacote `fmt`. Por isso, você precisa importá-lo.

   As primeiras linhas devem ficar assim.

   ```go
   package main

   import "fmt"
   ```

   <!-- fala: Depois de package main, importe o pacote éfe eme tê. -->

### Execute o código

No terminal, dentro da pasta onde está `main.go`, execute o código.

```shell
$ go run .
original: "The quick brown fox jumped over the lazy dog"
reversed: "god yzal eht revo depmuj xof nworb kciuq ehT"
reversed again: "The quick brown fox jumped over the lazy dog"
```

<!-- fala: Digite go run, espaço, ponto. Aparecem três linhas. A primeira traz a frase original sobre a raposa e o cachorro. A segunda traz todas as letras e os espaços em ordem inversa, e a terceira volta a mostrar a frase original. -->

Você pode ver a string original, o resultado da primeira inversão e, depois, o da segunda inversão, que equivale ao original.

Agora que o código está rodando, chegou a hora de testá-lo.

<a name="unit_test"></a>
## Acrescente um teste unitário

Nesta etapa, você vai escrever um teste unitário básico para a função `Reverse`.

### Escreva o código

1. No editor de texto, crie um arquivo chamado `reverse_test.go` dentro da pasta `fuzz`.

2. Cole o código a seguir em `reverse_test.go`.

   ```go
   package main

   import (
       "testing"
   )

   func TestReverse(t *testing.T) {
       testcases := []struct {
           in, want string
       }{
           {"Hello, world", "dlrow ,olleH"},
           {" ", " "},
           {"!12345", "54321!"},
       }
       for _, tc := range testcases {
           rev := Reverse(tc.in)
           if rev != tc.want {
                   t.Errorf("Reverse: %q, want %q", rev, tc.want)
           }
       }
   }
   ```

   <!-- fala: No pacote main, importe testing. A função Test Reverse recebe um ponteiro para testing ponto T. Monte uma tabela de casos com a entrada e a saída esperada. Hello, vírgula, espaço, world deve voltar ao contrário. Um espaço deve continuar sendo um espaço. Exclamação seguida dos números de um a cinco deve virar cinco, quatro, três, dois, um e exclamação. Percorra os casos, chame Reverse e, se a resposta for diferente da esperada, registre a falha com Error éfe mostrando os dois valores. -->

   Esse teste simples verifica se as strings de entrada listadas são invertidas corretamente.

### Execute o código

Execute o teste unitário com `go test`.

```shell
$ go test
PASS
ok      example/fuzz  0.013s
```

<!-- fala: A saída de go test mostra PASS. No exemplo, o pacote example barra fuzz termina o teste com sucesso em treze milissegundos. -->

A seguir, você vai transformar o teste unitário em um fuzz test.

<a name="fuzz_test"></a>
## Acrescente um fuzz test

Uma limitação do teste unitário é que quem desenvolve o código precisa acrescentar manualmente cada entrada ao teste. Uma das vantagens do fuzzing é gerar entradas para seu código. Isso pode revelar casos extremos que os testes que você imaginou não alcançaram.

Nesta seção, você vai converter o teste unitário em um fuzz test para gerar mais entradas com menos trabalho.

Você pode manter testes unitários, benchmarks e fuzz tests no mesmo arquivo `*_test.go`. Para este exemplo, porém, você vai converter o teste unitário em um fuzz test.

### Escreva o código

No editor de texto, substitua o teste unitário de `reverse_test.go` pelo fuzz test a seguir.

```go
func FuzzReverse(f *testing.F) {
    testcases := []string{"Hello, world", " ", "!12345"}
    for _, tc := range testcases {
        f.Add(tc)  // Use f.Add to provide a seed corpus
    }
    f.Fuzz(func(t *testing.T, orig string) {
        rev := Reverse(orig)
        doubleRev := Reverse(rev)
        if orig != doubleRev {
            t.Errorf("Before: %q, after: %q", orig, doubleRev)
        }
        if utf8.ValidString(orig) && !utf8.ValidString(rev) {
            t.Errorf("Reverse produced invalid UTF-8 string %q", rev)
        }
    })
}
```

<!-- fala: A função Fuzz Reverse recebe um ponteiro para testing ponto F. Use as três entradas do teste anterior como sementes e passe cada uma para éfe ponto Add. Em éfe ponto Fuzz, forneça uma função que recebe o teste e a string original. Inverta a string duas vezes. Se o resultado final for diferente da entrada, registre os dois valores. E, se a entrada era válida em UTF oito, mas a primeira inversão produziu uma string inválida, registre essa falha também. -->

O fuzzing também tem limitações. No teste unitário, você conseguia prever a saída esperada de `Reverse` e verificar se o resultado de fato correspondia à expectativa.

Por exemplo, para `Reverse("Hello, world")`, o teste unitário especifica o retorno `"dlrow ,olleH"`.

No fuzzing, não dá para prever o resultado esperado dessa maneira, pois você não controla as entradas.

Ainda assim, há propriedades de `Reverse` que você pode verificar em um fuzz test. Este teste verifica duas.

1. Inverter uma string duas vezes preserva o valor original.
2. Se a string era válida em UTF-8, a inversão continua sendo válida em UTF-8.

Repare nas diferenças de sintaxe entre o teste unitário e o fuzz test.

- O nome da função segue o padrão `FuzzXxx` em vez de `TestXxx`. O parâmetro é `*testing.F` em vez de `*testing.T`.
- Onde seria de esperar uma chamada a `t.Run`, aparece `f.Fuzz`. Ela recebe uma função chamada *fuzz target*, cujos parâmetros são `*testing.T` e os tipos para os quais o fuzzing vai gerar entradas. Com `f.Add`, você fornece as entradas do teste unitário como conjunto inicial de exemplos, o *seed corpus*.

Confira se importou o novo pacote, `unicode/utf8`.

```go
package main

import (
    "testing"
    "unicode/utf8"
)
```

<!-- fala: No pacote main, o bloco de imports agora reúne testing e Unicode barra UTF oito. -->

Com o teste unitário convertido em fuzz test, é hora de rodar o teste de novo.

### Execute o código

1. Rode o fuzz test sem gerar novas entradas para confirmar que as sementes passam.

   ```shell
   $ go test
   PASS
   ok      example/fuzz  0.013s
   ```

   <!-- fala: Execute go test. No exemplo aparece PASS, e o pacote termina com sucesso em treze milissegundos. -->

   Se houver outros testes nesse arquivo e você quiser executar apenas o fuzz test, pode usar `go test -run=FuzzReverse`.

2. Rode `FuzzReverse` com fuzzing para ver se alguma string gerada aleatoriamente provoca uma falha. Para isso, use `go test` com uma nova flag, `-fuzz`, definida como `Fuzz`. Copie o comando abaixo.

   ```shell
   $ go test -fuzz=Fuzz
   ```

   <!-- fala: O comando é go test, espaço, hífen fuzz, sinal de igual e Fuzz com éfe maiúsculo. -->

   Outra flag útil é `-fuzztime`, que limita a duração do fuzzing. Por exemplo, se você especificasse `-fuzztime 10s` no teste abaixo, ele terminaria por padrão depois de dez segundos, a menos que uma falha aparecesse antes. Consulte [esta seção](https://pkg.go.dev/cmd/go#hdr-Testing_flags) da documentação de `cmd/go` para conhecer outras flags de teste.

   Agora execute o comando que acabou de copiar.

   ```shell
   $ go test -fuzz=Fuzz
   fuzz: elapsed: 0s, gathering baseline coverage: 0/3 completed
   fuzz: elapsed: 0s, gathering baseline coverage: 3/3 completed, now fuzzing with 8 workers
   fuzz: minimizing 38-byte failing input file...
   --- FAIL: FuzzReverse (0.01s)
       --- FAIL: FuzzReverse (0.00s)
           reverse_test.go:20: Reverse produced invalid UTF-8 string "\x9c\xdd"

       Failing input written to testdata/fuzz/FuzzReverse/af69258a12129d6cbba438df5d5f25ba0ec050461c116f777e77ea7c9a0d217a
       To re-run:
       go test -run=FuzzReverse/af69258a12129d6cbba438df5d5f25ba0ec050461c116f777e77ea7c9a0d217a
   FAIL
   exit status 1
   FAIL    example/fuzz  0.030s
   ```

   <!-- fala: Ao executar go test com hífen fuzz igual a Fuzz, o Go mede a cobertura inicial dos três casos e começa a gerar entradas com oito processos de trabalho. Ele reduz um arquivo de entrada de trinta e oito bytes que causou uma falha. O teste informa na linha vinte que Reverse produziu uma string inválida em UTF oito. O Go grava a entrada em testdata barra fuzz barra Fuzz Reverse, nomeia o arquivo com um hash e mostra o comando para repetir aquele caso. O teste falha com código de saída um. -->

   Ocorreu uma falha durante o fuzzing. A entrada que causou o problema fica gravada em um arquivo do *seed corpus*. Esse arquivo será executado na próxima vez que você chamar `go test`, mesmo sem a flag `-fuzz`. Para ver a entrada que causou a falha, abra no editor de texto o arquivo que o Go gravou na pasta `testdata/fuzz/FuzzReverse`. Seu arquivo pode conter outra string, mas terá o mesmo formato.

   ```text
   go test fuzz v1
   string("泃")
   ```

   <!-- fala: A primeira linha diz go test fuzz vê um. A linha seguinte registra um valor do tipo string com um único caractere chinês. -->

   A primeira linha do arquivo do corpus indica a versão da codificação. Cada linha seguinte representa o valor de um dos tipos que compõem a entrada do corpus. Como o *fuzz target* recebe uma só entrada de dados, há apenas um valor depois da versão.

3. Execute `go test` de novo sem a flag `-fuzz`. O teste vai usar a nova entrada do corpus que provocou a falha.

   ```shell
   $ go test
   --- FAIL: FuzzReverse (0.00s)
       --- FAIL: FuzzReverse/af69258a12129d6cbba438df5d5f25ba0ec050461c116f777e77ea7c9a0d217a (0.00s)
           reverse_test.go:20: Reverse produced invalid string
   FAIL
   exit status 1
   FAIL    example/fuzz  0.016s
   ```

   <!-- fala: Mesmo sem gerar outros dados, go test reproduz a falha em Fuzz Reverse. A saída identifica o caso pelo hash, informa que Reverse produziu uma string inválida e encerra com código um. No exemplo, a execução levou dezesseis milissegundos. -->

O teste falhou. Vamos depurar o código.

<a name="fix_invalid_string_error"></a>
## Corrija o erro da string inválida

Nesta seção, você vai investigar a falha e corrigir o bug.

Se quiser, pare um pouco para pensar e tente resolver o problema por conta própria antes de prosseguir.

### Diagnostique o erro

Há várias formas de depurar esse erro. Se você usa o VS Code como editor de texto, pode [configurar o debugger](https://github.com/golang/vscode-go/blob/master/docs/debugging.md) para investigar.

Neste tutorial, vamos registrar no terminal informações úteis para a depuração.

Primeiro, veja o que diz a documentação de [`utf8.ValidString`](https://pkg.go.dev/unicode/utf8).

```text
ValidString reports whether s consists entirely of valid UTF-8-encoded runes.
```

<!-- fala: Valid String informa se toda a string é composta por runas com codificação UTF oito válida. -->

A versão atual de `Reverse` inverte a string byte por byte. É aí que está o problema. Para preservar as *runes* da string original codificadas em UTF-8, precisamos inverter a ordem das runes.

Para investigar por que a entrada, neste caso o caractere chinês `泃`, faz `Reverse` produzir uma string inválida ao inverter a ordem, você pode examinar quantas runes há na string invertida.

#### Escreva o código

No editor de texto, substitua o *fuzz target* dentro de `FuzzReverse` pelo trecho abaixo.

```go
f.Fuzz(func(t *testing.T, orig string) {
    rev := Reverse(orig)
    doubleRev := Reverse(rev)
    t.Logf("Number of runes: orig=%d, rev=%d, doubleRev=%d", utf8.RuneCountInString(orig), utf8.RuneCountInString(rev), utf8.RuneCountInString(doubleRev))
    if orig != doubleRev {
        t.Errorf("Before: %q, after: %q", orig, doubleRev)
    }
    if utf8.ValidString(orig) && !utf8.ValidString(rev) {
        t.Errorf("Reverse produced invalid UTF-8 string %q", rev)
    }
})
```

<!-- fala: Continue invertendo a string duas vezes e verificando as duas propriedades. Antes das verificações, acrescente uma chamada a tê ponto Log éfe. Use Rune Count In String do pacote UTF oito para mostrar quantas runas há na entrada original, na primeira inversão e na segunda. -->

A linha com `t.Logf` imprime uma mensagem no terminal se ocorrer um erro ou se você executar o teste com `-v`. Isso pode ajudar a depurar este problema específico.

#### Execute o código

Execute o teste com `go test`.

```shell
$ go test
--- FAIL: FuzzReverse (0.00s)
    --- FAIL: FuzzReverse/28f36ef487f23e6c7a81ebdaa9feffe2f2b02b4cddaa6252e87f69863046a5e0 (0.00s)
        reverse_test.go:16: Number of runes: orig=1, rev=3, doubleRev=1
        reverse_test.go:21: Reverse produced invalid UTF-8 string "\x83\xb3\xe6"
FAIL
exit status 1
FAIL    example/fuzz    0.598s
```

<!-- fala: O teste falha outra vez. Observe a contagem de runas na linha dezesseis. Uma na entrada, três depois da primeira inversão e uma depois da segunda. A linha vinte e um confirma que a primeira inversão produziu UTF oito inválido. O teste termina com código um. -->

Todas as strings do *seed corpus* inicial usavam um único byte por caractere. Mas caracteres como 泃 podem precisar de vários bytes. Por isso, inverter a string byte a byte estraga a codificação dos caracteres que ocupam vários bytes.

**Nota** — Se você quer entender melhor como Go lida com strings, leia o artigo [Strings, bytes, runes e caracteres em Go](https://go.dev/blog/strings).

Agora que você entende melhor o bug, corrija o erro na função `Reverse`.

### Corrija o erro

Para corrigir `Reverse`, vamos percorrer a string por runes em vez de bytes.

#### Escreva o código

No editor de texto, substitua a função `Reverse()` atual pelo código abaixo.

```go
func Reverse(s string) string {
    r := []rune(s)
    for i, j := 0, len(r)-1; i < len(r)/2; i, j = i+1, j-1 {
        r[i], r[j] = r[j], r[i]
    }
    return string(r)
}
```

<!-- fala: Converta a entrada para um slice de runas. Comece com um índice na primeira posição e outro na última. Enquanto o primeiro não chegar ao meio do slice, troque as runas das duas posições e aproxime os índices. Converta o slice de volta em string e retorne o resultado. -->

A principal diferença é que agora `Reverse` percorre cada `rune` da string em vez de cada `byte`. Este é apenas um exemplo. Ele não trata corretamente os [caracteres combinantes](https://en.wikipedia.org/wiki/Combining_character).

#### Execute o código

1. Rode o teste com `go test`.

   ```shell
   $ go test
   PASS
   ok      example/fuzz  0.016s
   ```

   <!-- fala: O comando go test exibe PASS e confirma o sucesso em dezesseis milissegundos no exemplo. -->

   Agora o teste passa!

2. Execute o fuzzing novamente com `go test -fuzz` para ver se surgem outros bugs.

   ```shell
   $ go test -fuzz=Fuzz
   fuzz: elapsed: 0s, gathering baseline coverage: 0/37 completed
   fuzz: minimizing 506-byte failing input file...
   fuzz: elapsed: 0s, gathering baseline coverage: 5/37 completed
   --- FAIL: FuzzReverse (0.02s)
       --- FAIL: FuzzReverse (0.00s)
           reverse_test.go:33: Before: "\x91", after: "�"

       Failing input written to testdata/fuzz/FuzzReverse/1ffc28f7538e29d79fce69fef20ce5ea72648529a9ca10bea392bcff28cd015c
       To re-run:
       go test -run=FuzzReverse/1ffc28f7538e29d79fce69fef20ce5ea72648529a9ca10bea392bcff28cd015c
   FAIL
   exit status 1
   FAIL    example/fuzz  0.032s
   ```

   <!-- fala: Com go test, hífen fuzz igual a Fuzz, o Go começa a medir a cobertura de trinta e sete casos e reduz uma entrada que falhou. O teste informa que antes das duas inversões havia um byte de valor hexadecimal noventa e um. Depois delas apareceu o caractere de substituição. O terminal mostra onde a entrada foi salva e o comando para repetir o teste pelo hash. A execução termina com falha e código um. -->

   Podemos ver que a string ficou diferente da original depois de duas inversões. Desta vez, a própria entrada contém uma sequência Unicode inválida. Como isso é possível se o fuzzing está gerando strings?

   Vamos depurar de novo.

<a name="fix_double_reverse_error"></a>
## Corrija o erro da dupla inversão

Nesta seção, você vai depurar a falha na dupla inversão e corrigir o bug.

Se quiser, pare um pouco para pensar e tente resolver o problema por conta própria antes de prosseguir.

### Diagnostique o erro

Como antes, há várias formas de investigar a falha. Nesse caso, usar um [debugger](https://github.com/golang/vscode-go/blob/master/docs/debugging.md) seria uma ótima ideia.

Neste tutorial, vamos registrar informações úteis para a depuração dentro da função `Reverse`.

Observe a string invertida com atenção para identificar o erro. Em Go, [uma string pode ser vista como uma sequência de bytes somente para leitura](https://go.dev/blog/strings) e pode conter bytes que não formam UTF-8 válido. A string original contém um único byte, `'\x91'`. Quando a string de entrada é convertida para `[]rune`, o Go interpreta os bytes como UTF-8 e substitui o byte inválido pelo caractere de substituição `�`. Ao comparar a representação UTF-8 desse caractere de substituição com os bytes da entrada, fica claro que são diferentes.

#### Escreva o código

1. No editor de texto, substitua a função `Reverse` pelo trecho abaixo.

   ```go
   func Reverse(s string) string {
       fmt.Printf("input: %q\n", s)
       r := []rune(s)
       fmt.Printf("runes: %q\n", r)
       for i, j := 0, len(r)-1; i < len(r)/2; i, j = i+1, j-1 {
           r[i], r[j] = r[j], r[i]
       }
       return string(r)
   }
   ```

   <!-- fala: Dentro de Reverse, imprima primeiro a entrada entre aspas. Depois de converter a string para um slice de runas, imprima o conteúdo do slice. Mantenha o laço que troca as runas das extremidades até o meio e retorne a string invertida. -->

   Isso vai nos ajudar a entender o que dá errado durante a conversão da string em um slice de runes.

#### Execute o código

Desta vez, queremos executar só o teste que está falhando para poder examinar os logs. Para isso, vamos usar `go test -run`.

Para rodar uma entrada específica do corpus de `FuzzXxx/testdata`, você pode passar `{FuzzTestName}/{filename}` para `-run`, ou seja, o nome do fuzz test seguido de uma barra e do nome do arquivo. Isso pode ser útil na depuração.

Neste caso, defina a flag `-run` com o hash exato do teste que falhou. Copie e cole o hash exclusivo que apareceu no seu terminal. Ele será diferente do que aparece abaixo.

```shell
$ go test -run=FuzzReverse/28f36ef487f23e6c7a81ebdaa9feffe2f2b02b4cddaa6252e87f69863046a5e0
input: "\x91"
runes: ['�']
input: "�"
runes: ['�']
--- FAIL: FuzzReverse (0.00s)
    --- FAIL: FuzzReverse/28f36ef487f23e6c7a81ebdaa9feffe2f2b02b4cddaa6252e87f69863046a5e0 (0.00s)
        reverse_test.go:16: Number of runes: orig=1, rev=1, doubleRev=1
        reverse_test.go:18: Before: "\x91", after: "�"
FAIL
exit status 1
FAIL    example/fuzz    0.145s
```

<!-- fala: Execute go test com hífen run igual a Fuzz Reverse, barra, e o hash do seu caso. A primeira entrada é o byte hexadecimal noventa e um. O slice de runas já contém o caractere de substituição. Na segunda chamada, tanto a entrada quanto o slice contêm esse caractere. A contagem fica em um nas três etapas, mas o valor final não é igual ao byte inicial. O teste falha com código um. -->

Agora que sabemos que a entrada é uma sequência Unicode inválida, vamos corrigir o erro na função `Reverse`.

### Corrija o erro

Para resolver o problema, vamos retornar um erro se a entrada de `Reverse` não for UTF-8 válido.

#### Escreva o código

1. No editor de texto, substitua a função `Reverse` atual pelo trecho a seguir.

   ```go
   func Reverse(s string) (string, error) {
       if !utf8.ValidString(s) {
           return s, errors.New("input is not valid UTF-8")
       }
       r := []rune(s)
       for i, j := 0, len(r)-1; i < len(r)/2; i, j = i+1, j-1 {
           r[i], r[j] = r[j], r[i]
       }
       return string(r), nil
   }
   ```

   <!-- fala: Modifique a assinatura de Reverse para retornar uma string e um erro. Se Valid String disser que a entrada é inválida, devolva a própria string junto com um erro criado por errors ponto New, informando que a entrada não é UTF oito válido. Se for válida, converta para runas, faça as trocas das extremidades para o centro e devolva a string convertida e nil. -->

   Com essa mudança, a função retorna um erro quando a string de entrada contém sequências que não são UTF-8 válido.

2. Como `Reverse` agora retorna um erro, adapte a função `main` para lidar com esse retorno extra sem interromper o exemplo. Substitua a função `main` atual pela seguinte.

   ```go
   func main() {
       input := "The quick brown fox jumped over the lazy dog"
       rev, revErr := Reverse(input)
       doubleRev, doubleRevErr := Reverse(rev)
       fmt.Printf("original: %q\n", input)
       fmt.Printf("reversed: %q, err: %v\n", rev, revErr)
       fmt.Printf("reversed again: %q, err: %v\n", doubleRev, doubleRevErr)
   }
   ```

   <!-- fala: Use a mesma frase em inglês sobre a raposa e o cachorro. Ao inverter a entrada, guarde o resultado e o erro em rev e rev Err. Na segunda chamada, passe rev e guarde o valor e o erro correspondentes. Imprima a frase original e, em seguida, cada uma das inversões com o respectivo erro. -->

   Essas chamadas a `Reverse` devem retornar `nil` como erro, pois a string de entrada é UTF-8 válido.

3. Você precisa importar os pacotes `errors` e `unicode/utf8`. O bloco de imports de `main.go` deve ficar assim.

   ```go
   import (
       "errors"
       "fmt"
       "unicode/utf8"
   )
   ```

   <!-- fala: Dentro dos parênteses de import, liste errors, éfe eme tê e Unicode barra UTF oito. -->

4. Modifique `reverse_test.go` para verificar se houve erros e, se houver, pular aquela entrada do teste com `return`.

   ```go
   func FuzzReverse(f *testing.F) {
       testcases := []string {"Hello, world", " ", "!12345"}
       for _, tc := range testcases {
           f.Add(tc)  // Use f.Add to provide a seed corpus
       }
       f.Fuzz(func(t *testing.T, orig string) {
           rev, err1 := Reverse(orig)
           if err1 != nil {
               return
           }
           doubleRev, err2 := Reverse(rev)
           if err2 != nil {
                return
           }
           if orig != doubleRev {
               t.Errorf("Before: %q, after: %q", orig, doubleRev)
           }
           if utf8.ValidString(orig) && !utf8.ValidString(rev) {
               t.Errorf("Reverse produced invalid UTF-8 string %q", rev)
           }
       })
   }
   ```

   <!-- fala: Em Fuzz Reverse, mantenha as três sementes e a função de teste. Na primeira chamada de Reverse, guarde também o primeiro erro. Se ele for diferente de nil, saia com return. Faça a mesma verificação depois da segunda chamada. Só então confira se a dupla inversão recupera a entrada original e se a inversão de uma string válida preserva o UTF oito. Use Error éfe se alguma das propriedades falhar. -->

   Como alternativa a `return`, você pode chamar `t.Skip()` para interromper a execução daquela entrada do fuzz test.

#### Execute o código

1. Execute o teste com `go test`.

   ```shell
   $ go test
   PASS
   ok      example/fuzz  0.019s
   ```

   <!-- fala: Go test mostra PASS. O exemplo termina com sucesso em dezenove milissegundos. -->

2. Execute o fuzzing com `go test -fuzz=Fuzz`. Depois de alguns segundos, interrompa com `Ctrl+C`. A menos que você passe a flag `-fuzztime`, o fuzz test vai rodar até encontrar uma entrada que provoque falha. Por padrão, se não houver falha, o teste roda indefinidamente. Você pode interrompê-lo com `Ctrl+C`.

   ```shell
   $ go test -fuzz=Fuzz
   fuzz: elapsed: 0s, gathering baseline coverage: 0/38 completed
   fuzz: elapsed: 0s, gathering baseline coverage: 38/38 completed, now fuzzing with 4 workers
   fuzz: elapsed: 3s, execs: 86342 (28778/sec), new interesting: 2 (total: 35)
   fuzz: elapsed: 6s, execs: 193490 (35714/sec), new interesting: 4 (total: 37)
   fuzz: elapsed: 9s, execs: 304390 (36961/sec), new interesting: 4 (total: 37)
   ...
   fuzz: elapsed: 3m45s, execs: 7246222 (32357/sec), new interesting: 8 (total: 41)
   ^Cfuzz: elapsed: 3m48s, execs: 7335316 (31648/sec), new interesting: 8 (total: 41)
   PASS
   ok      example/fuzz  228.000s
   ```

   <!-- fala: O comando verifica trinta e oito entradas iniciais e começa a gerar outras com quatro processos de trabalho. As linhas de progresso mostram o tempo, o total de execuções, a taxa por segundo e quantas entradas novas ampliaram a cobertura. No exemplo, ao interromper com Control C depois de três minutos e quarenta e oito segundos, o teste já tinha executado mais de sete milhões de casos, com oito entradas novas de interesse. O resultado é PASS. -->

3. Execute `go test -fuzz=Fuzz -fuzztime 30s` para limitar o fuzzing a trinta segundos caso nenhuma falha seja encontrada.

   ```shell
   $ go test -fuzz=Fuzz -fuzztime 30s
   fuzz: elapsed: 0s, gathering baseline coverage: 0/5 completed
   fuzz: elapsed: 0s, gathering baseline coverage: 5/5 completed, now fuzzing with 4 workers
   fuzz: elapsed: 3s, execs: 80290 (26763/sec), new interesting: 12 (total: 12)
   fuzz: elapsed: 6s, execs: 210803 (43501/sec), new interesting: 14 (total: 14)
   fuzz: elapsed: 9s, execs: 292882 (27360/sec), new interesting: 14 (total: 14)
   fuzz: elapsed: 12s, execs: 371872 (26329/sec), new interesting: 14 (total: 14)
   fuzz: elapsed: 15s, execs: 517169 (48433/sec), new interesting: 15 (total: 15)
   fuzz: elapsed: 18s, execs: 663276 (48699/sec), new interesting: 15 (total: 15)
   fuzz: elapsed: 21s, execs: 771698 (36143/sec), new interesting: 15 (total: 15)
   fuzz: elapsed: 24s, execs: 924768 (50990/sec), new interesting: 16 (total: 16)
   fuzz: elapsed: 27s, execs: 1082025 (52427/sec), new interesting: 17 (total: 17)
   fuzz: elapsed: 30s, execs: 1172817 (30281/sec), new interesting: 17 (total: 17)
   fuzz: elapsed: 31s, execs: 1172817 (0/sec), new interesting: 17 (total: 17)
   PASS
   ok      example/fuzz  31.025s
   ```

   <!-- fala: Acrescente a opção hífen fuzz time, um espaço e trinta seguido de ésse. O exemplo começa com cinco entradas e quatro processos de trabalho. Depois de trinta segundos de fuzzing, foram feitas um milhão, cento e setenta e duas mil, oitocentas e dezessete execuções, com dezessete entradas novas de interesse. O comando termina com sucesso em pouco mais de trinta e um segundos. -->

   O fuzzing passou!

   Além de `-fuzz`, várias outras flags foram acrescentadas a `go test`. Você pode consultá-las na [documentação](https://go.dev/security/fuzz/#custom-settings).

   Veja [Fuzzing em Go](https://go.dev/security/fuzz/#command-line-output) para saber mais sobre os termos usados na saída. Por exemplo, “new interesting” se refere às entradas que aumentam a cobertura de código do corpus existente do fuzz test. É normal que esse número cresça rapidamente no início do fuzzing, tenha alguns picos à medida que o teste descobre novos caminhos no código e depois cresça mais devagar com o passar do tempo.

<a name="conclusion"></a>
## Conclusão

Muito bem! Você acaba de conhecer os fundamentos do fuzzing em Go.

O próximo passo é escolher uma função do seu código que gostaria de testar com fuzzing e experimentar. Se você encontrar um bug no próprio código, considere incluí-lo na [galeria de achados do projeto](https://go.dev/wiki/Fuzzing-trophy-case).

Se tiver algum problema ou uma ideia para uma funcionalidade, [abra uma issue](https://go.dev/issue/new/?&labels=fuzz).

Para discutir o recurso ou dar sugestões em geral, participe também do [canal #fuzzing](https://gophers.slack.com/archives/CH5KV1AKE) no Slack da comunidade Gophers.

Para continuar a leitura, consulte a documentação em [go.dev/security/fuzz](https://go.dev/security/fuzz/#requirements).

## Código completo

**main.go**

```go
package main

import (
    "errors"
    "fmt"
    "unicode/utf8"
)

func main() {
    input := "The quick brown fox jumped over the lazy dog"
    rev, revErr := Reverse(input)
    doubleRev, doubleRevErr := Reverse(rev)
    fmt.Printf("original: %q\n", input)
    fmt.Printf("reversed: %q, err: %v\n", rev, revErr)
    fmt.Printf("reversed again: %q, err: %v\n", doubleRev, doubleRevErr)
}

func Reverse(s string) (string, error) {
    if !utf8.ValidString(s) {
        return s, errors.New("input is not valid UTF-8")
    }
    r := []rune(s)
    for i, j := 0, len(r)-1; i < len(r)/2; i, j = i+1, j-1 {
        r[i], r[j] = r[j], r[i]
    }
    return string(r), nil
}
```

<!-- fala: No arquivo principal, o pacote main importa errors, éfe eme tê e Unicode barra UTF oito. A função main apresenta a frase original, a primeira inversão, a segunda inversão e os dois erros. Reverse recebe uma string e devolve uma string e um erro. Ela começa verificando a validade da entrada em UTF oito. Se a entrada for inválida, devolve a própria entrada junto com o erro. Se for válida, converte o texto em runas, troca em pares as posições das extremidades até chegar ao centro e devolve o texto invertido e nil. -->

**reverse_test.go**

```go
package main

import (
    "testing"
    "unicode/utf8"
)

func FuzzReverse(f *testing.F) {
    testcases := []string{"Hello, world", " ", "!12345"}
    for _, tc := range testcases {
        f.Add(tc) // Use f.Add to provide a seed corpus
    }
    f.Fuzz(func(t *testing.T, orig string) {
        rev, err1 := Reverse(orig)
        if err1 != nil {
            return
        }
        doubleRev, err2 := Reverse(rev)
        if err2 != nil {
            return
        }
        if orig != doubleRev {
            t.Errorf("Before: %q, after: %q", orig, doubleRev)
        }
        if utf8.ValidString(orig) && !utf8.ValidString(rev) {
            t.Errorf("Reverse produced invalid UTF-8 string %q", rev)
        }
    })
}
```

<!-- fala: No arquivo de teste, importe testing e Unicode barra UTF oito. Fuzz Reverse começa com três sementes, a saudação Hello, world, um espaço e a exclamação seguida dos números de um a cinco. Passe cada uma para Add e registre com Fuzz a função que recebe o teste e a string gerada. Execute Reverse duas vezes e, se qualquer chamada retornar erro, interrompa só esse caso. Nos demais, verifique se a dupla inversão reproduz o original e se uma entrada UTF oito válida produz uma inversão válida. Quando alguma condição falhar, registre os valores com Error éfe. -->

[Voltar ao início](https://go.dev/doc/tutorial/fuzz#top)
