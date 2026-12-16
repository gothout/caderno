> **Nota dos autores.** Este documento foi escrito para o lançamento do Go em 2009 e não recebe atualizações regulares. Continua sendo um bom guia para o núcleo da linguagem, mas deixa de fora mudanças importantes na linguagem, como generics, no ecossistema, como módulos, e nas bibliotecas acrescentadas desde então. Consulte a [issue 28782](https://go.dev/issue/28782) para entender o contexto. Para a lista completa de mudanças, veja as [notas de lançamento](https://go.dev/doc/devel/release).

<a name="introduction"></a>
## Introdução

Go é uma linguagem de programação de código aberto que prioriza simplicidade, confiabilidade e eficiência. Foi projetada com o objetivo específico de facilitar a criação de software em grande escala. Embora aproveite ideias de linguagens anteriores, tem particularidades que dão aos bons programas em Go um estilo diferente do que você encontra nas linguagens próximas. Traduzir diretamente um programa de C++ ou Java para Go dificilmente produz um resultado satisfatório. Um programa Java foi pensado para Java. Se, por outro lado, você abordar o problema do ponto de vista de Go, pode chegar a um programa bem diferente e que funcione muito bem. Para escrever bem em Go, é importante entender as características e as maneiras de fazer as coisas próprias da linguagem. Também vale conhecer as convenções já estabelecidas para nomes, formatação, estrutura dos programas e assim por diante. Isso facilita a leitura do seu código por outras pessoas que programam em Go.

Este documento reúne orientações para escrever código Go claro e idiomático. Ele complementa a [especificação da linguagem](https://go.dev/ref/spec), o [Tour de Go](https://go.dev/tour/) e o guia [Como escrever código em Go](https://go.dev/doc/code.html). Recomendamos ler os três primeiro.

<a name="examples"></a>
### Exemplos

O [código-fonte dos pacotes Go](https://go.dev/src/) tem duas funções. Ele forma a biblioteca central e serve de exemplo de como usar a linguagem. Além disso, muitos pacotes trazem exemplos completos e executáveis, que funcionam por conta própria e que você pode rodar diretamente no [go.dev](https://go.dev/). Veja [este exemplo](https://go.dev/pkg/strings/#example-Map). Se precisar, clique na palavra “Example” para abri-lo. Quando tiver dúvida sobre como abordar um problema ou implementar alguma coisa, a documentação, o código e os exemplos da biblioteca podem trazer respostas, ideias e contexto.

<a name="formatting"></a>
## Formatação

Questões de formatação estão entre as que geram mais discussão e têm menos consequências. As pessoas conseguem se adaptar a estilos diferentes, mas é melhor quando não precisam fazer isso. Se todos seguem o mesmo estilo, gastam menos tempo discutindo o assunto. O desafio é chegar perto desse cenário ideal sem criar um guia extenso e cheio de regras.

Em Go adotamos uma abordagem pouco usual. A máquina cuida de quase toda a formatação. O programa `gofmt` lê o código Go e o devolve com um padrão de indentação e alinhamento vertical. Os comentários são preservados e, quando necessário, reformatados. Você também pode usar `go fmt`, que trabalha no nível do pacote, enquanto `gofmt` trabalha com arquivos de código-fonte. Se aparecer uma situação nova e você ficar na dúvida sobre a formatação, rode `gofmt`. Se o resultado parecer estranho, reorganize o programa ou relate um bug do `gofmt`. Evite criar contornos para driblar a ferramenta.

Por exemplo, ninguém precisa gastar tempo alinhando os comentários dos campos de uma struct. O `gofmt` faz isso. Considere a declaração abaixo.

```go
type T struct {
    name string // name of the object
    value int // its value
}
```

<!-- fala: Na struct T, o nome do objeto é uma string e o valor é um inteiro. Os comentários começam em posições diferentes porque os campos têm comprimentos diferentes. -->

O `gofmt` alinha as colunas.

```go
type T struct {
    name    string // name of the object
    value   int    // its value
}
```

<!-- fala: Depois da formatação, nomes, tipos e comentários ficam alinhados em três colunas. O conteúdo da struct permanece igual. -->

Todo o código Go dos pacotes da biblioteca padrão passou pelo `gofmt`.

Ainda há alguns detalhes de formatação. Em poucas palavras, são estes.

- **Indentação.** Usamos tabulações. Por padrão é o que o `gofmt` produz. Só use espaços quando for indispensável.

- **Comprimento da linha.** Go não limita o tamanho da linha. Ninguém precisa se preocupar em ultrapassar o espaço de um cartão perfurado. Se a linha parecer comprida demais, quebre-a e indente a continuação com uma tabulação a mais.

- **Parênteses.** Go exige menos parênteses que C e Java. A sintaxe das estruturas de controle, como `if`, `for` e `switch`, dispensa os parênteses em torno da condição. A hierarquia de precedência dos operadores também é mais curta e clara. Veja a expressão.

```go
x<<8 + y<<16
```

<!-- fala: Desloque os bits de x oito posições para a esquerda e os de y dezesseis posições para a esquerda. Depois some os dois resultados. -->

Em Go, a expressão significa justamente o que os espaços sugerem. Em outras linguagens citadas, a precedência pode levar a outra interpretação.

<a name="commentary"></a>
## Comentários

Go oferece comentários de bloco no estilo de C, com `/* */`, e comentários de linha no estilo de C++, com `//`. O mais comum é usar comentários de linha. Os de bloco aparecem sobretudo em comentários de pacote, mas também são úteis dentro de uma expressão ou para desativar trechos grandes de código.

Quando um comentário vem imediatamente antes de uma declaração no nível superior, sem uma linha em branco entre os dois, ele documenta aquela declaração. Esses *doc comments* são a principal documentação de um pacote ou comando Go. Para saber mais, leia [Comentários de documentação em Go](https://go.dev/doc/comment).

<a name="names"></a>
## Nomes

Os nomes importam tanto em Go quanto em qualquer outra linguagem. Em Go, eles têm até um efeito semântico. A visibilidade de um nome fora do pacote depende de o primeiro caractere ser uma letra maiúscula. Por isso vale dedicar algum tempo às convenções de nomes em programas Go.

<a name="package-names"></a>
### Nomes de pacotes

Quando você importa um pacote, o nome dele passa a ser a forma de acessar seu conteúdo. Considere esta importação.

```go
import "bytes"
```

<!-- fala: Importamos o pacote bytes usando o caminho dele na biblioteca padrão. -->

Agora o pacote que fez a importação pode usar `bytes.Buffer`. É útil quando todo mundo consegue se referir ao conteúdo pelo mesmo nome. Para isso, escolha um bom nome de pacote, curto, direto e que dê uma ideia do que há ali. Por convenção, os nomes de pacote são uma única palavra em minúsculas. Evite sublinhados ou uma combinação de maiúsculas e minúsculas. Na dúvida, seja breve. Toda pessoa que usar o pacote vai digitar esse nome. Também não precisa se preocupar com colisões de antemão. O nome do pacote é apenas o nome padrão na importação. Ele pode se repetir em outras partes do universo de código Go. No caso raro de conflito, quem importa pode escolher outro nome para uso local. De toda forma, o caminho escrito na importação identifica precisamente o pacote, o que torna a confusão rara.

Outra convenção é usar como nome do pacote o último componente do diretório dos fontes. Importamos o pacote de `src/encoding/base64` com `"encoding/base64"`, mas o nome dele é `base64`. Formas como `encoding_base64` e `encodingBase64` repetiriam o caminho sem necessidade.

Quem importa o pacote usa o nome dele para acessar o conteúdo. Aproveite esse contexto para evitar repetições nos nomes exportados. Evite a notação `import .`. Ela pode simplificar testes que precisam rodar fora do pacote testado, mas deve ser evitada nos outros casos. O tipo de leitor com buffer no pacote `bufio`, por exemplo, chama-se `Reader`. Se fosse `BufReader`, repetiria parte da informação que já está em `bufio.Reader`, um nome claro e conciso. E, como os nomes importados vêm acompanhados do pacote, `bufio.Reader` não entra em conflito com `io.Reader`. Da mesma forma, a função que cria instâncias de `ring.Ring`, ou seja, um *construtor* em Go, normalmente se chamaria `NewRing`. Como `Ring` é o único tipo exportado e o pacote já se chama `ring`, a função se chama apenas `New`. Quem usa o pacote lê `ring.New`. Use a estrutura dos pacotes a seu favor ao escolher nomes.

Outro exemplo curto é `once.Do`. A chamada `once.Do(setup)` é fácil de ler e ganharia pouco com o nome `once.DoOrWaitUntilDone(setup)`. Nomes longos não tornam o programa automaticamente mais legível. Muitas vezes um bom comentário de documentação vale mais do que um nome comprido.

<a name="Getters"></a>
### Getters

Go não gera getters e setters automaticamente. Você pode escrevê-los e muitas vezes faz sentido fazê-lo. No nome do getter, o prefixo `Get` é dispensável e foge da convenção da linguagem. Se o campo se chama `owner`, com inicial minúscula e sem exportação, dê ao método de leitura o nome `Owner`, com inicial maiúscula e exportado, em lugar de `GetOwner`. A regra de maiúsculas para exportação já permite distinguir o campo do método. Se houver necessidade de um setter, o nome provável é `SetOwner`. Os dois nomes ficam naturais no uso.

```go
owner := obj.Owner()
if owner != user {
    obj.SetOwner(user)
}
```

<!-- fala: Primeiro, o método Owner informa quem é o dono do objeto. Se a pessoa for diferente do usuário atual, chamamos Set Owner para atualizar esse campo. -->

<a name="interface-names"></a>
### Nomes de interfaces

Por convenção, o nome de uma interface com um único método vem do nome do método com o sufixo inglês *-er* ou uma mudança parecida, formando um substantivo que indica quem realiza a ação. Alguns exemplos são `Reader`, `Writer`, `Formatter` e `CloseNotifier`.

Há vários nomes consagrados desse tipo. Vale respeitar tanto esses nomes quanto os nomes das funções a que se referem. `Read`, `Write`, `Close`, `Flush`, `String` e outros têm assinaturas e significados estabelecidos. Para evitar confusão, só dê um desses nomes ao seu método se ele tiver a mesma assinatura e o mesmo significado. A recíproca também vale. Se o método do seu tipo faz o mesmo que um método de um tipo bem conhecido, use o mesmo nome e a mesma assinatura. Chame de `String` o método que converte o valor para string. Evite `ToString`.

<a name="mixed-caps"></a>
### Maiúsculas no meio do nome

Por fim, a convenção de Go para nomes formados por várias palavras é marcar o início delas com maiúsculas, como em `MixedCaps` ou `mixedCaps`, sem usar sublinhados.

<a name="semicolons"></a>
## Ponto e vírgula

Assim como a de C, a gramática formal de Go usa ponto e vírgula para encerrar instruções. Mas, nos fontes de Go, quase nunca precisamos escrevê-lo. O analisador léxico, ou *lexer*, segue uma regra simples para inserir esses sinais automaticamente durante a leitura do texto.

A regra considera o último token antes de uma quebra de linha. Pode ser um identificador, o que inclui palavras como `int` e `float64`, um literal básico, como um número ou uma constante de string, ou um dos tokens a seguir.

```go
break continue fallthrough return ++ -- ) }
```

<!-- fala: A lista do guia inclui break, continue, fallthrough, return, incremento, decremento, fechamento de parênteses e fechamento de chaves. -->

Nesses casos, o analisador sempre insere um ponto e vírgula depois do token. Uma forma de lembrar a regra é pensar que, quando a quebra de linha vem depois de um token capaz de encerrar uma instrução, entra um ponto e vírgula.

> **Nota do Caderno.** A [especificação sobre ponto e vírgula](https://go.dev/ref/spec#Semicolons) também inclui o fechamento de colchetes, `]`, ausente da lista do guia.

Também dá para omitir o ponto e vírgula imediatamente antes de fechar uma chave. Considere a instrução abaixo.

```go
    go func() { for { dst <- <-src } }()
```

<!-- fala: Uma função anônima é iniciada em uma goroutine. Dentro dela, um laço recebe valores do channel de origem e envia cada um ao channel de destino. -->

Essa instrução dispensa pontos e vírgulas escritos. No Go idiomático você vai encontrá-los, por exemplo, nas cláusulas do laço `for`, separando a inicialização, a condição e a instrução de continuação. Eles também são necessários para separar várias instruções na mesma linha, se você optar por escrever assim.

Uma consequência das regras de inserção é que a chave de abertura de uma estrutura de controle, como `if`, `for`, `switch` ou `select`, precisa ficar na mesma linha do cabeçalho. Se você passar a chave para a linha de baixo, o analisador pode inserir um ponto e vírgula antes dela, com efeitos indesejados. Escreva desta forma.

```go
if i < f() {
    g()
}
```

<!-- fala: A condição verifica se i é menor que o resultado da função f. A chave abre na mesma linha da condição e, dentro do bloco, chamamos g. -->

Evite a forma abaixo.

```go
if i < f()  // wrong!
{           // wrong!
    g()
}
```

<!-- fala: Aqui a quebra de linha depois da chamada de f encerra a instrução antes da hora. A chave ficou sozinha na linha seguinte e o código está errado. -->

<a name="control-structures"></a>
## Estruturas de controle

As estruturas de controle de Go têm parentesco com as de C e algumas diferenças importantes. Em vez de laços distintos com `do` e `while`, existe um `for` um pouco mais geral. O `switch` é mais flexível. Tanto `if` quanto `switch` aceitam uma instrução opcional de inicialização, como a de `for`. `break` e `continue` aceitam um rótulo opcional que indica qual estrutura encerrar ou qual laço continuar. Há também estruturas novas, como o *type switch* e o `select`, que permite escolher entre várias operações de comunicação. A sintaxe também muda um pouco. As condições dispensam parênteses e os corpos precisam sempre estar entre chaves.

<a name="if"></a>
### If

Em Go, um `if` simples tem esta aparência.

```go
if x > 0 {
    return y
}
```

<!-- fala: Se x for maior que zero, a função devolve y. -->

A obrigatoriedade das chaves incentiva a distribuir até um `if` simples em várias linhas. Essa é uma boa prática de qualquer forma, principalmente quando o corpo contém uma instrução de controle como `return` ou `break`.

Como `if` e `switch` aceitam uma instrução de inicialização, é comum usá-la para definir uma variável local.

```go
if err := file.Chmod(0664); err != nil {
    log.Print(err)
    return err
}
```

<!-- fala: Tentamos mudar as permissões do arquivo com Chmod e guardamos o erro na própria inicialização do if. Se houver um erro, registramos a mensagem e devolvemos o erro a quem chamou. -->

Nas bibliotecas de Go, quando o corpo de um `if` não segue para a próxima instrução porque termina com `break`, `continue`, `goto` ou `return`, o `else` desnecessário costuma ser omitido.

```go
f, err := os.Open(name)
if err != nil {
    return err
}
codeUsing(f)
```

<!-- fala: A função tenta abrir um arquivo. Se a abertura falhar, devolve o erro imediatamente. Quando a execução chega à linha seguinte, o arquivo já está disponível para uso. -->

É uma situação comum. O código precisa se proteger de uma sequência de erros possíveis. Fica fácil de ler quando o caminho de sucesso segue direto para baixo e os casos de erro são tratados conforme aparecem. Como esses casos tendem a terminar em `return`, o código dispensa os blocos `else`.

```go
f, err := os.Open(name)
if err != nil {
    return err
}
d, err := f.Stat()
if err != nil {
    f.Close()
    return err
}
codeUsing(f, d)
```

<!-- fala: Aqui há duas possíveis falhas. Primeiro, ao abrir o arquivo. Depois, ao consultar os dados dele com Stat. Se a segunda operação falhar, fechamos o arquivo antes de devolver o erro. Só usamos o arquivo e seus dados se as duas operações derem certo. -->

<a name="redeclaration"></a>
### Redeclaração e reatribuição

Vale uma observação sobre o exemplo anterior. Ele mostra um detalhe da declaração curta `:=`. A declaração que chama `os.Open` é a seguinte.

```go
f, err := os.Open(name)
```

<!-- fala: O resultado da abertura vai para duas variáveis, f e err. -->

Essa instrução declara as duas variáveis, `f` e `err`. Algumas linhas depois, aparece a chamada a `f.Stat`.

```go
d, err := f.Stat()
```

<!-- fala: Agora o resultado de Stat vai para d e err. Preste atenção ao nome err, que apareceu de novo. -->

Parece que a linha declara `d` e `err`. Repare, porém, que `err` aparece nas duas instruções. A repetição é válida. A primeira instrução declara `err` e a segunda apenas *reatribui* seu valor. Em outras palavras, `f.Stat` usa a variável `err` que já foi declarada acima e lhe dá um valor novo.

Uma variável `v` já declarada pode aparecer em uma declaração com `:=` quando as três condições a seguir valem ao mesmo tempo.

- A declaração está no mesmo escopo da declaração existente de `v`. Se a anterior estiver em um escopo externo, a declaração criará uma variável nova. Veja a observação abaixo.

- É possível atribuir a `v` o valor correspondente da inicialização.

- A declaração cria pelo menos uma outra variável.

Essa particularidade tem uma justificativa prática. Fica fácil reaproveitar uma única variável `err`, por exemplo, numa sequência longa de `if` e `else`. Você vai encontrar esse uso com frequência.

> **Observação.** Em Go, os parâmetros e os valores de retorno de uma função têm o mesmo escopo do corpo da função, embora apareçam no texto antes das chaves que delimitam o corpo.

<a name="for"></a>
### For

O laço `for` de Go lembra o de C, com algumas diferenças. Ele reúne as funções de `for` e `while` e não há um `do-while`. São três formas, das quais só uma usa pontos e vírgulas.

```go
// Like a C for
for init; condition; post { }

// Like a C while
for condition { }

// Like a C for(;;)
for { }
```

<!-- fala: A primeira tem inicialização, condição e atualização, como o for de C. A segunda traz apenas a condição, como um while. Na terceira, o for vem sem condição e repete indefinidamente até que algo interrompa o laço. -->

A declaração curta facilita criar a variável de índice no próprio laço.

```go
sum := 0
for i := 0; i < 10; i++ {
    sum += i
}
```

<!-- fala: Começamos com soma zero. O índice começa em zero, cresce de um em um e é somado ao acumulador enquanto for menor que dez. A soma de zero a nove dá quarenta e cinco. -->

Para percorrer um array, um slice, uma string ou um map, ou para ler de um channel, a cláusula `range` pode controlar o laço.

```go
for key, value := range oldMap {
    newMap[key] = value
}
```

<!-- fala: Para cada par de chave e valor do map antigo, o código grava no map novo o valor na mesma chave. -->

Se precisar só do primeiro item que `range` produz, a chave ou o índice, omita o segundo.

```go
for key := range m {
    if key.expired() {
        delete(m, key)
    }
}
```

<!-- fala: Aqui só nos interessa a chave. Se ela estiver vencida, a função delete remove a entrada correspondente do map. -->

Se precisar só do segundo item, o valor, descarte o primeiro com o *identificador em branco*, escrito como um sublinhado.

```go
sum := 0
for _, value := range array {
    sum += value
}
```

<!-- fala: O sublinhado descarta o índice. A cada volta, o valor de um elemento do array entra na soma. -->

O identificador em branco tem muitos usos, como veremos [mais adiante](https://go.dev/doc/effective_go#blank).

Em strings, `range` faz mais um trabalho por você. Ele interpreta o UTF-8 e separa os pontos de código Unicode. Ao encontrar uma codificação inválida, consome um byte e produz a runa de substituição U+FFFD. Em Go, `rune` é o nome usado para um ponto de código Unicode individual e também o tipo predefinido associado. Veja a [especificação da linguagem](https://go.dev/ref/spec#Rune_literals) para entender os detalhes. Considere o laço abaixo.

```go
for pos, char := range "日本\x80語" { // \x80 is an illegal UTF-8 encoding
    fmt.Printf("character %#U starts at byte position %d\n", char, pos)
}
```

<!-- fala: A string tem caracteres japoneses e um byte inválido entre o segundo e o terceiro caractere. Para cada runa, a função de impressão mostra o código Unicode e a posição inicial em bytes. -->

A saída é a seguinte.

```text
character U+65E5 '日' starts at byte position 0
character U+672C '本' starts at byte position 3
character U+FFFD '�' starts at byte position 6
character U+8A9E '語' starts at byte position 7
```

<!-- fala: A primeira runa começa no byte zero e a segunda no byte três. No byte seis aparece o caractere de substituição. Como o erro consome um único byte, o próximo caractere começa no byte sete. -->

Por fim, Go não tem operador vírgula. Tanto `++` quanto `--` são instruções e não produzem o valor de uma expressão. Para atualizar várias variáveis juntas num `for`, use uma atribuição em paralelo. Isso exclui o uso de `++` e `--` nessa atribuição.

```go
// Reverse a
for i, j := 0, len(a)-1; i < j; i, j = i+1, j-1 {
    a[i], a[j] = a[j], a[i]
}
```

<!-- fala: Para inverter a sequência, um índice começa na esquerda e outro na direita. A atribuição paralela troca os elementos. Outra atribuição avança o primeiro índice e recua o segundo, até que eles se encontrem. -->

<a name="switch"></a>
### Switch

O `switch` de Go tem um uso mais geral que o de C. As expressões não precisam ser constantes nem inteiros. Os casos são avaliados de cima para baixo até a primeira correspondência. Quando você omite a expressão do `switch`, a comparação é feita com `true`. Por isso é possível, e idiomático, escrever uma cadeia de `if`, `else if` e `else` como um `switch`.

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

<!-- fala: A função converte um caractere hexadecimal em número. Se for de zero a nove, calcula a distância até o caractere zero. Para letras de a até f, minúsculas ou maiúsculas, calcula a distância até a primeira letra e soma dez. Se nenhum caso combinar, devolve zero. -->

A execução não passa automaticamente para o caso seguinte. Você pode, porém, reunir vários valores em uma lista separada por vírgulas.

```go
func shouldEscape(c byte) bool {
    switch c {
    case ' ', '?', '&', '=', '#', '+', '%':
        return true
    }
    return false
}
```

<!-- fala: A função testa se o caractere precisa de escape. Espaço, interrogação, e comercial, sinal de igual, cerquilha, mais e porcentagem estão no mesmo caso. Qualquer um deles dá verdadeiro. Os demais dão falso. -->

Embora apareça com menos frequência em Go do que em outras linguagens da família de C, o `break` pode encerrar um `switch` antes do fim. Às vezes queremos sair do laço que contém o `switch`. Em Go, basta dar um rótulo ao laço e indicar esse rótulo no `break`. O exemplo mostra os dois usos.

```go
Loop:
    for n := 0; n < len(src); n += size {
        switch {
        case src[n] < sizeOne:
            if validateOnly {
                break
            }
            size = 1
            update(src[n])

        case src[n] < sizeTwo:
            if n+1 >= len(src) {
                err = errShortInput
                break Loop
            }
            if validateOnly {
                break
            }
            size = 2
            update(src[n] + src[n+1]<<shift)
        }
    }
```

<!-- fala: O laço tem o rótulo Loop. Quando o objetivo é apenas validar, o break simples sai do switch. Se o segundo caso precisar de mais um byte e a entrada terminar antes, o código registra o erro de entrada curta e usa break Loop para sair do laço inteiro. -->

A instrução `continue` também aceita um rótulo opcional, mas só se aplica a laços.

Para encerrar esta seção, veja uma rotina de comparação de slices de bytes que usa dois `switch`.

```go
// Compare returns an integer comparing the two byte slices,
// lexicographically.
// The result will be 0 if a == b, -1 if a < b, and +1 if a > b
func Compare(a, b []byte) int {
    for i := 0; i < len(a) && i < len(b); i++ {
        switch {
        case a[i] > b[i]:
            return 1
        case a[i] < b[i]:
            return -1
        }
    }
    switch {
    case len(a) > len(b):
        return 1
    case len(a) < len(b):
        return -1
    }
    return 0
}
```

<!-- fala: A comparação segue a ordem lexicográfica. O primeiro switch procura a primeira posição em que os bytes diferem e devolve um ou menos um conforme a ordem. Se toda a parte comum coincide, o segundo switch compara os comprimentos. Com conteúdo e tamanho iguais, o retorno é zero. -->

<a name="type_switch"></a>
### Type switch

Um `switch` também pode descobrir o tipo dinâmico de uma variável de interface. Esse *type switch* usa a sintaxe de uma *type assertion*, com a palavra-chave `type` entre parênteses. Se a expressão do switch declarar uma variável, ela terá o tipo correspondente dentro de cada cláusula. É comum reaproveitar o próprio nome nessa declaração. Na prática, cada caso declara uma nova variável com o mesmo nome e um tipo diferente.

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

<!-- fala: A variável externa t recebe um valor de tipo ainda desconhecido. Dentro de cada caso, t passa a ter o tipo testado. O exemplo trata um booleano, um inteiro e ponteiros para esses dois tipos. No caso padrão, a formatação com T maiúsculo revela o tipo inesperado. -->

<a name="functions"></a>
## Funções

<a name="multiple-returns"></a>
### Vários valores de retorno

Uma das particularidades do Go é que funções e métodos podem devolver vários valores. Isso facilita resolver duas situações um tanto desajeitadas em C. Uma delas é sinalizar um erro usando um valor no mesmo canal do resultado, como `-1` para `EOF`. A outra é alterar um argumento passado por endereço.

Em C, uma gravação com erro é indicada por uma contagem negativa. O código do erro fica guardado em outro lugar, sujeito a mudar. Em Go, `Write` pode devolver uma contagem *e* um erro. Imagine a resposta “sim, gravei alguns bytes, mas não consegui gravar todos porque o dispositivo ficou cheio”. A assinatura de `Write` nos arquivos do pacote `os` é esta.

```go
func (file *File) Write(b []byte) (n int, err error)
```

<!-- fala: O método pertence a um ponteiro para File. Recebe um slice de bytes e devolve dois resultados, um inteiro chamado n e um erro chamado err. -->

Como explica a documentação, o método devolve a quantidade de bytes gravados e um `error` diferente de `nil` quando `n != len(b)`. É um padrão comum. Veja mais exemplos na seção de tratamento de erros.

Uma abordagem parecida dispensa passar um ponteiro para o valor de retorno para simular um parâmetro por referência. Veja uma função simples que, a partir de uma posição num slice de bytes, localiza um número e devolve esse número junto com a próxima posição.

```go
func nextInt(b []byte, i int) (int, int) {
    for ; i < len(b) && !isDigit(b[i]); i++ {
    }
    x := 0
    for ; i < len(b) && isDigit(b[i]); i++ {
        x = x*10 + int(b[i]) - '0'
    }
    return x, i
}
```

<!-- fala: A função next Int começa no índice informado e pula o que não for dígito. Depois monta o número da esquerda para a direita. A cada dígito, multiplica o valor anterior por dez e soma o novo dígito. Devolve o número e o índice em que parou. -->

Você poderia usá-la para percorrer os números de um slice de entrada `b` assim.

```go
    for i := 0; i < len(b); {
        x, i = nextInt(b, i)
        fmt.Println(x)
    }
```

<!-- fala: O laço começa no índice zero. Cada chamada recebe o índice atual, devolve um número para x e atualiza o índice para a próxima chamada. A cada volta o programa imprime o número lido. -->

> **Nota do Caderno.** Esse trecho pressupõe que `x` já exista. Se você o estiver montando dentro de uma função, declare `var x int` antes do laço.

<a name="named-results"></a>
### Parâmetros de resultado nomeados

Você pode dar nomes aos “parâmetros” de saída, ou resultados, de uma função Go e usá-los como variáveis comuns, assim como os parâmetros de entrada. Ao iniciar a função, cada resultado nomeado recebe o valor zero do seu tipo. Se a função executar `return` sem argumentos, serão devolvidos os valores que esses parâmetros tiverem naquele momento.

Os nomes são opcionais, mas podem deixar o código mais curto e mais claro. Eles servem como documentação. Se dermos nomes aos resultados de `nextInt`, fica evidente o que significa cada um dos dois inteiros.

```go
func nextInt(b []byte, pos int) (value, nextPos int) {
```

<!-- fala: O primeiro resultado é value, o número encontrado. O segundo é next Pos, a posição em que a próxima busca deve começar. -->

Como os resultados nomeados já são inicializados e estão ligados ao `return` sem argumentos, também podem simplificar o código. Esta versão de `io.ReadFull` faz bom uso disso.

```go
func ReadFull(r Reader, buf []byte) (n int, err error) {
    for len(buf) > 0 && err == nil {
        var nr int
        nr, err = r.Read(buf)
        n += nr
        buf = buf[nr:]
    }
    return
}
```

<!-- fala: A função continua lendo enquanto houver espaço no buffer e nenhum erro. A cada leitura, soma a quantidade de bytes lidos a n e avança o início do buffer. O return final devolve a contagem acumulada e o erro atual. -->

<a name="defer"></a>
### Defer

A instrução `defer` agenda uma chamada de função para o momento imediatamente anterior ao retorno da função que executou o `defer`. É um recurso pouco comum e muito eficaz para lidar com situações como a liberação de recursos que precisa ocorrer independentemente do caminho de retorno. Os exemplos clássicos são liberar um mutex e fechar um arquivo.

```go
// Contents returns the file's contents as a string.
func Contents(filename string) (string, error) {
    f, err := os.Open(filename)
    if err != nil {
        return "", err
    }
    defer f.Close()  // f.Close will run when we're finished.

    var result []byte
    buf := make([]byte, 100)
    for {
        n, err := f.Read(buf[0:])
        result = append(result, buf[0:n]...) // append is discussed later.
        if err != nil {
            if err == io.EOF {
                break
            }
            return "", err  // f will be closed if we return here.
        }
    }
    return string(result), nil // f will be closed if we return here.
}
```

<!-- fala: A função abre um arquivo. Se der certo, já agenda o fechamento com defer. Em seguida lê blocos de até cem bytes, acrescentando os bytes recebidos ao resultado. O fim do arquivo encerra o laço. Um erro diferente faz a função retornar antes. Em ambos os caminhos, o arquivo é fechado. -->

Adiar uma chamada como `Close` tem duas vantagens. Primeiro, você garante que o fechamento não será esquecido. É fácil cometer esse erro quando se altera a função mais tarde para acrescentar outro caminho de retorno. Segundo, o fechamento fica escrito perto da abertura. Fica bem mais claro do que procurar o fechamento no fim da função.

Os argumentos da função adiada, incluindo o *receiver* no caso de um método, são avaliados no instante em que a instrução `defer` é executada. A chamada propriamente dita vem depois. Assim, você evita se preocupar com variáveis que mudam durante a execução da função. Isso também permite que uma única linha com `defer` agende várias execuções. Veja um exemplo bem simples.

```go
for i := 0; i < 5; i++ {
    defer fmt.Printf("%d ", i)
}
```

<!-- fala: O índice do laço vai de zero a quatro. A cada volta o programa agenda uma impressão. Cada impressão guarda o valor que o índice tinha naquele instante. -->

As chamadas adiadas seguem a ordem LIFO. A última agendada é a primeira a executar. Ao retornar, a função imprime `4 3 2 1 0`. Uma aplicação mais realista é acompanhar o fluxo de execução das funções no programa. Podemos escrever duas rotinas simples de rastreamento.

```go
func trace(s string)   { fmt.Println("entering:", s) }
func untrace(s string) { fmt.Println("leaving:", s) }

// Use them like this:
func a() {
    trace("a")
    defer untrace("a")
    // do something....
}
```

<!-- fala: A função trace registra a entrada e untrace registra a saída. Ao entrar em a, chamamos trace imediatamente e deixamos a saída agendada com defer. -->

Dá para melhorar aproveitando que os argumentos são avaliados quando `defer` executa. A rotina que registra a entrada pode preparar o argumento da rotina que registra a saída. Veja o exemplo.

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

<!-- fala: Agora trace registra a entrada e devolve o nome da função. Esse nome vira argumento da chamada adiada que registra a saída. A função principal chama b, que por sua vez chama a. -->

A saída será esta.

```text
entering: b
in b
entering: a
in a
leaving: a
leaving: b
```

<!-- fala: Primeiro entramos em b e aparece a mensagem de dentro de b. Em seguida entramos em a e vemos a mensagem de a. Na volta, saímos primeiro de a e só depois de b. -->

Quem está acostumado a gerenciar recursos por bloco em outras linguagens pode estranhar `defer`. É justamente o fato de trabalhar no nível da função inteira, além dos limites de cada bloco, que torna possíveis algumas de suas aplicações mais interessantes e poderosas. Veremos outra delas na seção sobre `panic` e `recover`.

<a name="data"></a>
## Dados

<a name="allocation_new"></a>
### Alocação com `new`

Go tem duas operações básicas de alocação, as funções nativas `new` e `make`. Como elas fazem coisas diferentes e se aplicam a tipos diferentes, é fácil se confundir. Mas as regras são simples. Vamos começar por `new`. Essa função nativa aloca memória. Quando você passa um tipo, ao contrário do que fazem funções de mesmo nome em algumas outras linguagens, ela não executa uma *inicialização* personalizada da memória. Ela apenas a *zera*. Ou seja, `new(T)` reserva espaço zerado para uma nova variável do tipo `T` e devolve o endereço dela, um valor do tipo `*T`. Na terminologia do Go, ela devolve um ponteiro para um valor zero do tipo `T` que acabou de ser alocado.

A partir do Go 1.26, `new` também aceita como argumento uma expressão que produz um valor. Esse valor determina o conteúdo inicial da variável. Por exemplo, `new(int64(300))` aloca uma nova variável do tipo `int64`, inicializada com 300, e devolve o endereço dela.

Como `new` aplicado a um tipo fornece memória zerada, vale a pena projetar as estruturas de dados para que o valor zero de cada tipo já possa ser usado sem outra inicialização. Assim, quem usa a estrutura pode criá-la com `new` e começar a trabalhar na hora. Por exemplo, a documentação de `bytes.Buffer` diz que “o valor zero de `Buffer` é um buffer vazio pronto para uso”. Da mesma forma, `sync.Mutex` não tem construtor explícito nem método `Init`. O valor zero de um `sync.Mutex` já é um mutex destravado.

Essa característica de ter um valor zero útil se transmite aos tipos que reúnem esses campos. Considere a declaração a seguir.

```go
type SyncedBuffer struct {
    lock    sync.Mutex
    buffer  bytes.Buffer
}
```

<!-- fala: A struct SyncedBuffer reúne dois campos. O primeiro é um mutex para controlar o acesso. O segundo é um buffer de bytes. Os dois já funcionam com seus valores zero. -->

Valores do tipo `SyncedBuffer` também ficam prontos para uso assim que são alocados ou simplesmente declarados. No próximo trecho, tanto `p` quanto `v` funcionam corretamente sem nenhuma preparação adicional.

```go
p := new(SyncedBuffer)  // type *SyncedBuffer
var v SyncedBuffer      // type  SyncedBuffer
```

<!-- fala: Com new, a variável p recebe um ponteiro para SyncedBuffer. Com a declaração var, a variável v contém o próprio SyncedBuffer. Nos dois casos, o mutex começa destravado e o buffer, vazio. -->

<a name="composite_literals"></a>
### Construtores e literais compostos

Às vezes, o valor zero não basta. É preciso um construtor que inicialize o objeto, como neste exemplo adaptado do pacote `os`.

```go
func NewFile(fd int, name string) *File {
    if fd < 0 {
        return nil
    }
    f := new(File)
    f.fd = fd
    f.name = name
    f.dirinfo = nil
    f.nepipe = 0
    return f
}
```

<!-- fala: A função NewFile recebe o descritor e o nome do arquivo. Se o descritor for negativo, devolve nil. Caso contrário, aloca um File, preenche os campos de descritor e nome, define as informações de diretório como nil, zera o contador e devolve o ponteiro. -->

Há bastante código repetitivo nesse trecho. Podemos simplificá-lo com um *literal composto*, uma expressão que cria uma instância nova toda vez que é avaliada.

```go
func NewFile(fd int, name string) *File {
    if fd < 0 {
        return nil
    }
    f := File{fd, name, nil, 0}
    return &f
}
```

<!-- fala: A verificação do descritor continua igual. Agora criamos o File de uma vez, com os quatro valores entre chaves, e devolvemos o endereço da variável local f. -->

Repare que em Go, ao contrário de C, é perfeitamente válido devolver o endereço de uma variável local. A memória associada a ela continua existindo depois que a função retorna. Na verdade, obter o endereço de um literal composto aloca uma instância nova a cada avaliação. Assim, podemos juntar as duas últimas linhas.

```go
    return &File{fd, name, nil, 0}
```

<!-- fala: O operador de endereço vem imediatamente antes do literal de File. Com uma única expressão, criamos o valor e devolvemos um ponteiro para ele. -->

Quando você usa um literal composto de struct com campos posicionais, precisa informar todos os campos na ordem da declaração. Porém, se identificar os elementos explicitamente com pares `campo: valor`, pode escrever os inicializadores em qualquer ordem. Os campos omitidos ficam com os respectivos valores zero. Assim, podemos escrever o seguinte.

```go
    return &File{fd: fd, name: name}
```

<!-- fala: Indicamos pelo nome só os campos fd e name. Os outros dois já recebem os valores zero adequados aos seus tipos, nil e zero. -->

No caso extremo, se o literal composto não contiver campo algum, ele cria o valor zero do tipo. As expressões `new(File)` e `&File{}` são equivalentes.

Também dá para criar literais compostos de arrays, slices e maps. Nesses casos, os rótulos são os índices ou as chaves do map, conforme a estrutura. Nos exemplos a seguir, a inicialização funciona independentemente dos valores de `Enone`, `Eio` e `Einval`, desde que sejam distintos.

```go
a := [...]string   {Enone: "no error", Eio: "Eio", Einval: "invalid argument"}
s := []string      {Enone: "no error", Eio: "Eio", Einval: "invalid argument"}
m := map[int]string{Enone: "no error", Eio: "Eio", Einval: "invalid argument"}
```

<!-- fala: Associamos três códigos de erro às respectivas mensagens em um array, em um slice e em um map. No array, os três pontos deixam o compilador deduzir o tamanho. No array e no slice, os códigos servem de índices. No map, eles são as chaves inteiras. -->

<a name="allocation_make"></a>
### Alocação com `make`

Voltando à alocação, a função nativa `make(T, args)` tem outro papel em relação a `new(T)`. Ela só cria slices, maps e channels e devolve um valor *inicializado* do tipo `T`, em vez de um ponteiro `*T` para um valor *zerado*. A diferença existe porque, internamente, esses três tipos representam referências a estruturas de dados que precisam de inicialização antes do uso. Um slice, por exemplo, é um descritor com três itens. Ele contém um ponteiro para os dados dentro de um array, o comprimento e a capacidade. Enquanto esses itens estiverem com seus valores zero, o slice será `nil`. Para slices, maps e channels, `make` inicializa a estrutura de dados interna e deixa o valor pronto para uso. Veja um exemplo.

```go
make([]int, 10, 100)
```

<!-- fala: Passamos três informações a make. Queremos um slice de inteiros, com comprimento dez e capacidade cem. -->

Essa chamada aloca um array de 100 inteiros e cria um slice de comprimento 10 e capacidade 100 que aponta para os primeiros 10 elementos do array. Ao criar um slice, você pode omitir a capacidade. A seção sobre slices explica isso em mais detalhes. Já `new([]int)` devolve um ponteiro para uma estrutura de slice recém-alocada e zerada, ou seja, um ponteiro para um slice de valor `nil`.

Os exemplos a seguir ilustram a diferença entre `new` e `make`.

```go
var p *[]int = new([]int)       // allocates slice structure; *p == nil; rarely useful
var v  []int = make([]int, 100) // the slice v now refers to a new array of 100 ints

// Unnecessarily complex:
var p *[]int = new([]int)
*p = make([]int, 100, 100)

// Idiomatic:
v := make([]int, 100)
```

<!-- fala: Com new, p aponta para um slice que ainda vale nil. Com make, v já se refere a um novo array de cem inteiros. Você poderia alocar o ponteiro e depois gravar nele o resultado de make, mas é bem mais simples criar v diretamente com make e o comprimento cem. -->

Lembre que `make` só se aplica a maps, slices e channels e não devolve um ponteiro. Para obter um ponteiro explícito, aloque com `new` ou use o operador de endereço em uma variável.

<a name="arrays"></a>
### Arrays

Arrays são úteis para planejar em detalhes a disposição dos dados na memória e, às vezes, ajudam a evitar alocações. Mas seu papel principal é servir de base para os slices, assunto da próxima seção. Para preparar o terreno, vamos ver alguns pontos sobre arrays.

Há diferenças importantes entre o funcionamento dos arrays em Go e em C. Em Go, valem as regras a seguir.

- Arrays são valores. Atribuir um array a outro copia todos os elementos.

- Em particular, ao passar um array a uma função, ela recebe uma *cópia* do array, em vez de um ponteiro para ele.

- O tamanho de um array faz parte do tipo. Os tipos `[10]int` e `[20]int` são distintos.

O fato de arrays serem valores pode ser útil, mas também pode ter um custo alto. Se quiser um comportamento e uma eficiência parecidos com os de C, passe um ponteiro para o array.

```go
func Sum(a *[3]float64) (sum float64) {
    for _, v := range *a {
        sum += v
    }
    return
}

array := [...]float64{7.0, 8.5, 9.1}
x := Sum(&array)  // Note the explicit address-of operator
```

<!-- fala: A função Sum recebe um ponteiro para um array de três números de ponto flutuante. Ela percorre o array e acumula a soma. Passamos explicitamente o endereço do array com sete, oito vírgula cinco e nove vírgula um. A soma é vinte e quatro vírgula seis. -->

Mesmo esse estilo é pouco idiomático em Go. Prefira slices.

<a name="slices"></a>
### Slices

Slices envolvem arrays e oferecem uma interface mais geral, poderosa e prática para sequências de dados. Com exceção de estruturas com dimensões explícitas, como matrizes de transformação, a maior parte do trabalho com arrays em Go é feita por meio de slices.

Um slice guarda uma referência a um array subjacente. Quando você atribui um slice a outro, ambos passam a se referir ao mesmo array. Se uma função recebe um slice como argumento e altera seus elementos, quem chamou a função vê as mudanças, como se tivesse passado um ponteiro para o array subjacente. Assim, uma função `Read` pode receber um slice no lugar de um ponteiro e uma contagem. O comprimento do slice define o limite de dados que podem ser lidos. Veja a assinatura do método `Read` do tipo `File`, do pacote `os`.

```go
func (f *File) Read(buf []byte) (n int, err error)
```

<!-- fala: Read é um método de um ponteiro para File. Recebe um slice de bytes chamado buf e devolve dois resultados, a quantidade de bytes lidos e um possível erro. -->

O método devolve a quantidade de bytes lidos e um valor de erro, se houver. Para ler dados e colocá-los nos primeiros 32 bytes de um buffer maior, `buf`, faça um *recorte* do buffer. É o sentido de *slice* quando a palavra é usada como verbo em inglês.

```go
    n, err := f.Read(buf[0:32])
```

<!-- fala: Chamamos Read passando o trecho de buf que começa no índice zero e vai até antes do índice trinta e dois. O método pode preencher até trinta e dois bytes. Guardamos a quantidade lida em n e o erro em err. -->

Esse tipo de recorte é comum e eficiente. Aliás, deixando a eficiência de lado por um instante, o trecho a seguir também faria a leitura para os primeiros 32 bytes do buffer.

```go
    var n int
    var err error
    for i := 0; i < 32; i++ {
        nbytes, e := f.Read(buf[i:i+1])  // Read one byte.
        n += nbytes
        if nbytes == 0 || e != nil {
            err = e
            break
        }
    }
```

<!-- fala: O laço tenta ler um byte de cada vez em um recorte de comprimento um. A cada volta, soma a quantidade lida ao total. Se a leitura não trouxer nenhum byte ou devolver um erro, guarda o erro e sai do laço. -->

Você pode mudar o comprimento de um slice enquanto ele couber nos limites do array subjacente. Basta atribuir ao slice um recorte dele mesmo. A *capacidade*, disponível pela função nativa `cap`, indica o maior comprimento que o slice pode assumir. A função a seguir acrescenta dados a um slice. Se os dados ultrapassarem a capacidade, ela realoca o slice. No fim, devolve o slice resultante. A implementação aproveita o fato de que `len` e `cap` aceitam um slice `nil` e devolvem 0 nesse caso.

```go
func Append(slice, data []byte) []byte {
    l := len(slice)
    if l + len(data) > cap(slice) {  // reallocate
        // Allocate double what's needed, for future growth.
        newSlice := make([]byte, (l+len(data))*2)
        // The copy function is predeclared and works for any slice type.
        copy(newSlice, slice)
        slice = newSlice
    }
    slice = slice[0:l+len(data)]
    copy(slice[l:], data)
    return slice
}
```

<!-- fala: Primeiro guardamos o comprimento atual e verificamos se os novos dados cabem. Se o espaço for insuficiente, make reserva o dobro do necessário para permitir crescimento, e copy transfere os dados antigos. Depois ajustamos o comprimento, copiamos os novos bytes a partir do fim anterior e devolvemos o slice atualizado. -->

Precisamos devolver o slice porque, embora `Append` consiga alterar os elementos de `slice`, o próprio slice é passado por valor. O que se copia na chamada é a estrutura que guarda o ponteiro, o comprimento e a capacidade durante a execução.

Acrescentar dados a um slice é tão útil que Go oferece a função nativa `append`. Ainda precisamos de mais algumas informações para entender como ela foi projetada. Vamos voltar a ela mais adiante.

<a name="two_dimensional_slices"></a>
### Slices de duas dimensões

Os arrays e slices de Go têm uma dimensão. Para criar o equivalente a um array ou slice de duas dimensões, defina um array de arrays ou um slice de slices, como a seguir.

```go
type Transform [3][3]float64  // A 3x3 array, really an array of arrays.
type LinesOfText [][]byte     // A slice of byte slices.
```

<!-- fala: O tipo Transform representa uma matriz de três por três. É um array com três arrays de três números cada. Já LinesOfText é um slice em que cada elemento é outro slice, desta vez de bytes. -->

Como os slices têm comprimento variável, cada slice interno pode ter um comprimento diferente. É uma situação comum no exemplo de `LinesOfText`, em que cada linha de texto tem seu próprio comprimento.

```go
text := LinesOfText{
    []byte("Now is the time"),
    []byte("for all good gophers"),
    []byte("to bring some fun to the party."),
}
```

<!-- fala: Criamos três linhas de texto e convertemos cada string em um slice de bytes. A frase em inglês convida todos os bons gophers a animar a festa. As linhas têm tamanhos diferentes e ficam juntas no mesmo slice externo. -->

Às vezes, é preciso alocar um slice de duas dimensões, por exemplo, ao processar uma imagem linha a linha, trabalhando com os pixels. Há duas maneiras de fazer isso. Uma é alocar cada slice separadamente. A outra é alocar um único array e fazer cada slice apontar para uma parte dele. A escolha depende da aplicação. Se os slices puderem crescer ou encolher, aloque-os de maneira independente para evitar sobrescrever a linha seguinte. Caso contrário, pode ser mais eficiente construir a estrutura com uma única alocação para os dados. Para comparar, veja um esboço de cada alternativa. Primeiro, uma linha de cada vez.

```go
// Allocate the top-level slice.
picture := make([][]uint8, YSize) // One row per unit of y.
// Loop over the rows, allocating the slice for each row.
for i := range picture {
    picture[i] = make([]uint8, XSize)
}
```

<!-- fala: Começamos com um slice externo com tantas posições quanto a altura da imagem. O laço passa por cada posição e aloca um slice de inteiros de oito bits sem sinal com o comprimento da largura da imagem. Cada linha tem sua própria alocação. -->

Agora vamos alocar os dados de uma vez só e dividi-los em linhas.

```go
// Allocate the top-level slice, the same as before.
picture := make([][]uint8, YSize) // One row per unit of y.
// Allocate one large slice to hold all the pixels.
pixels := make([]uint8, XSize*YSize) // Has type []uint8 even though picture is [][]uint8.
// Loop over the rows, slicing each row from the front of the remaining pixels slice.
for i := range picture {
    picture[i], pixels = pixels[:XSize], pixels[XSize:]
}
```

<!-- fala: O slice externo continua tendo uma posição por linha. Alocamos todos os pixels em um único slice, com largura vezes altura elementos. A cada volta, o começo desse slice vira uma linha da imagem. O restante fica disponível para as próximas linhas. -->

<a name="maps"></a>
### Maps

Maps são estruturas de dados nativas, práticas e poderosas, que associam valores de um tipo, a *chave*, a valores de outro tipo, o *elemento* ou *valor*. A chave pode ser de qualquer tipo para o qual o operador de igualdade esteja definido. Isso inclui inteiros, números de ponto flutuante e complexos, strings, ponteiros, interfaces cujo tipo dinâmico aceite comparação de igualdade, structs e arrays comparáveis. Slices não podem servir de chave porque a igualdade entre slices não está definida. Assim como os slices, os maps guardam referências a uma estrutura de dados subjacente. Se você passar um map a uma função que altera o conteúdo dele, as mudanças serão visíveis para quem chamou a função.

Para construir um map, você pode usar a sintaxe habitual dos literais compostos, com dois-pontos separando cada chave de seu valor. Isso facilita montar um map durante a inicialização.

```go
var timeZone = map[string]int{
    "UTC":  0*60*60,
    "EST": -5*60*60,
    "CST": -6*60*60,
    "MST": -7*60*60,
    "PST": -8*60*60,
}
```

<!-- fala: O map timeZone associa siglas de fusos horários a diferenças em segundos em relação ao horário universal. UTC vale zero. Os outros quatro valores equivalem a menos cinco, menos seis, menos sete e menos oito horas. Multiplicamos por sessenta duas vezes para converter horas em segundos. -->

A sintaxe para atribuir e consultar valores em maps é a mesma dos arrays e slices. A diferença é que o índice não precisa ser um inteiro.

```go
offset := timeZone["EST"]
```

<!-- fala: Usamos a string E S T entre colchetes para consultar o map. A variável offset recebe o equivalente a cinco horas negativas, menos dezoito mil segundos. -->

Ao procurar por uma chave que não está no map, você recebe o valor zero do tipo dos elementos daquele map. Se ele guardar inteiros, por exemplo, uma consulta por uma chave inexistente devolve `0`. Dá para implementar um conjunto com um map de valores `bool`. Para incluir um item, atribua `true` à entrada correspondente. Para verificar se ele faz parte do conjunto, basta consultar a chave.

```go
attended := map[string]bool{
    "Ann": true,
    "Joe": true,
    ...
}

if attended[person] { // will be false if person is not in the map
    fmt.Println(person, "was at the meeting")
}
```

<!-- fala: As entradas de Ann e Joe valem verdadeiro, indicando que foram à reunião. O if consulta a chave com o nome da pessoa e imprime a mensagem de presença quando o resultado é verdadeiro. Se o nome estiver ausente, a consulta já devolve falso. -->

Às vezes, você precisa distinguir uma entrada ausente de uma entrada com valor zero. Existe uma entrada para `"UTC"` ou recebemos 0 porque a chave não está no map? Uma forma de atribuição múltipla permite distinguir os dois casos.

```go
var seconds int
var ok bool
seconds, ok = timeZone[tz]
```

<!-- fala: Declaramos um inteiro chamado seconds e um booleano chamado ok. Na mesma consulta ao map, seconds recebe o valor e ok informa se a chave existe. -->

Por razões fáceis de perceber, essa forma é conhecida como *comma ok*, ou “vírgula ok”. No exemplo, se `tz` estiver no map, `seconds` receberá o valor correspondente e `ok` será verdadeiro. Se a chave estiver ausente, `seconds` receberá zero e `ok` será falso. A função a seguir combina essa técnica com uma mensagem de erro útil.

```go
func offset(tz string) int {
    if seconds, ok := timeZone[tz]; ok {
        return seconds
    }
    log.Println("unknown time zone:", tz)
    return 0
}
```

<!-- fala: A função offset consulta o fuso no próprio if. Se a chave existir, devolve os segundos, inclusive se forem zero. Se faltar, registra qual fuso é desconhecido e devolve zero. -->

Para testar a presença de uma chave sem se preocupar com o valor armazenado, use o [identificador em branco](https://go.dev/doc/effective_go#blank), `_`, no lugar da variável que receberia o valor.

```go
_, present := timeZone[tz]
```

<!-- fala: O sublinhado descarta o número de segundos. A variável present recebe apenas a informação de que a chave existe ou não. -->

Para apagar uma entrada, use a função nativa `delete`. Os argumentos são o map e a chave a excluir. É seguro chamar a função mesmo se a chave já estiver ausente.

```go
delete(timeZone, "PDT")  // Now on Standard Time
```

<!-- fala: Ao voltar ao horário padrão, removemos do map a sigla P D T, do horário de verão do Pacífico. Se ela já não estiver lá, o map fica como estava. -->

<a name="printing"></a>
### Impressão de valores

A impressão formatada em Go segue um estilo parecido com o da família `printf` de C, mas é mais rica e geral. As funções ficam no pacote `fmt` e seus nomes começam com letra maiúscula, como `fmt.Printf`, `fmt.Fprintf` e `fmt.Sprintf`. As que trabalham com strings, como `Sprintf`, devolvem uma string em vez de preencher um buffer fornecido por você.

Você não precisa fornecer uma string de formatação. Para cada uma das funções `Printf`, `Fprintf` e `Sprintf`, existe outro par de funções, como `Print` e `Println`. Elas dispensam a string de formatação e geram um formato padrão para cada argumento. As versões `Println` também inserem um espaço entre os argumentos e acrescentam uma quebra de linha no fim. Já as versões `Print` só acrescentam espaço entre dois operandos se nenhum dos dois for uma string. No exemplo, todas as linhas produzem a mesma saída.

```go
fmt.Printf("Hello %d\n", 23)
fmt.Fprint(os.Stdout, "Hello ", 23, "\n")
fmt.Println("Hello", 23)
fmt.Println(fmt.Sprint("Hello ", 23))
```

<!-- fala: Usamos Printf com um formato decimal, Fprint com a saída padrão, Println com dois argumentos e, por último, Println com a string montada por Sprint. Nos quatro casos, aparece a palavra Hello, um espaço, o número vinte e três e uma quebra de linha. -->

As funções de impressão da família de `fmt.Fprint` aceitam como primeiro argumento qualquer objeto que implemente a interface `io.Writer`. Dois exemplos conhecidos são as variáveis `os.Stdout` e `os.Stderr`.

Aqui começam as diferenças em relação a C. Primeiro, formatos numéricos como `%d` não exigem indicadores de sinal nem de tamanho. As rotinas de impressão usam o tipo do argumento para identificar essas características.

```go
var x uint64 = 1<<64 - 1
fmt.Printf("%d %x; %d %x\n", x, x, int64(x), int64(x))
```

<!-- fala: Criamos o maior inteiro sem sinal de sessenta e quatro bits, dois elevado a sessenta e quatro menos um. Imprimimos em decimal e hexadecimal. Depois convertemos para inteiro de sessenta e quatro bits com sinal e repetimos os dois formatos. -->

A saída é a seguinte.

```text
18446744073709551615 ffffffffffffffff; -1 -1
```

<!-- fala: Na primeira parte, vemos o maior valor sem sinal de sessenta e quatro bits. Em hexadecimal, são dezesseis letras F. Depois da conversão para inteiro com sinal, o mesmo padrão de bits representa menos um. Tanto em decimal quanto em hexadecimal, aparece menos um. -->

Se você só precisa da conversão padrão, como a representação decimal para inteiros, use o formato genérico `%v`, de *value*, “valor”. O resultado é exatamente o que `Print` e `Println` produziriam para aquele valor. Além disso, o formato imprime *qualquer* valor, inclusive arrays, slices, structs e maps. Veja uma instrução que imprime o map de fusos horários da seção anterior.

```go
fmt.Printf("%v\n", timeZone)  // or just fmt.Println(timeZone)
```

<!-- fala: Passamos o map timeZone para Printf com o formato de valor padrão e uma quebra de linha. Uma chamada direta a Println com o mesmo map também funciona. -->

O resultado é este.

```text
map[CST:-21600 EST:-18000 MST:-25200 PST:-28800 UTC:0]
```

<!-- fala: O map aparece entre colchetes. Cada sigla de fuso vem acompanhada da diferença em segundos. A primeira é C S T, com menos vinte e um mil e seiscentos segundos. A última é UTC, com zero. -->

Ao imprimir maps com chaves de texto, `Printf` e as funções da mesma família ordenam a saída lexicograficamente pelas chaves.

Para imprimir uma struct, o formato modificado `%+v` inclui o nome de cada campo junto com seu valor. Para qualquer valor, a forma alternativa `%#v` imprime a representação completa na sintaxe do Go.

```go
type T struct {
    a int
    b float64
    c string
}
t := &T{ 7, -2.35, "abc\tdef" }
fmt.Printf("%v\n", t)
fmt.Printf("%+v\n", t)
fmt.Printf("%#v\n", t)
fmt.Printf("%#v\n", timeZone)
```

<!-- fala: A struct T tem um inteiro, um número de ponto flutuante e uma string com tabulação. Criamos um ponteiro para ela e comparamos a impressão padrão, a impressão com nomes dos campos e a sintaxe completa de Go. Por fim, usamos essa última forma no map de fusos. -->

Veja a saída.

```text
&{7 -2.35 abc   def}
&{a:7 b:-2.35 c:abc     def}
&main.T{a:7, b:-2.35, c:"abc\tdef"}
map[string]int{"CST":-21600, "EST":-18000, "MST":-25200, "PST":-28800, "UTC":0}
```

<!-- fala: A primeira linha mostra os três valores. A segunda inclui os nomes a, b e c. A terceira mostra também o tipo main ponto T e a string entre aspas com a tabulação representada por um escape. A quarta linha mostra o tipo do map e todos os seus pares de chaves e valores. -->

Repare nos sinais de E comercial, `&`. Você também pode obter o formato de string entre aspas usando `%q` com um valor do tipo `string` ou `[]byte`. A forma alternativa `%#q` usa crases quando possível. O formato `%q` também se aplica a inteiros e runas e produz uma constante de runa entre aspas simples. Além disso, `%x` funciona com strings, arrays de bytes e slices de bytes, assim como com inteiros, e gera uma sequência hexadecimal longa. Com um espaço no formato, `% x`, ele separa os bytes com espaços.

Outro formato útil é `%T`, que imprime o *tipo* de um valor.

```go
fmt.Printf("%T\n", timeZone)
```

<!-- fala: Chamamos Printf com o sinal de porcentagem e a letra T maiúscula. O argumento é o map timeZone. Agora queremos saber o tipo dele. -->

A saída é a seguinte.

```text
map[string]int
```

<!-- fala: O tipo impresso é um map em que as chaves são strings e os valores são inteiros. -->

Se quiser controlar o formato padrão de um tipo que você criou, basta definir nele um método com a assinatura `String() string`. Para nosso tipo simples `T`, o método poderia ser assim.

```go
func (t *T) String() string {
    return fmt.Sprintf("%d/%g/%q", t.a, t.b, t.c)
}
fmt.Printf("%v\n", t)
```

<!-- fala: O método String recebe um ponteiro para T. Ele usa Sprintf para montar uma string com o inteiro em decimal, o número de ponto flutuante em formato compacto e o texto entre aspas. Barras separam os campos. Quando imprimimos com o formato padrão, esse método é chamado. -->

A saída passa a ter este formato.

```text
7/-2.35/"abc\tdef"
```

<!-- fala: A linha mostra sete, uma barra, menos dois vírgula trinta e cinco, outra barra e a string entre aspas. Entre as letras a, b, c e o grupo d, e, f, vemos o escape que representa a tabulação. -->

Se precisar imprimir tanto *valores* do tipo `T` quanto ponteiros para `T`, o receiver, ou receptor, de `String` deve ser do tipo valor. No exemplo usamos um ponteiro por ser mais eficiente e idiomático para tipos struct. Veja mais detalhes adiante, na seção sobre [receivers por ponteiro e por valor](https://go.dev/doc/effective_go#pointers_vs_values).

Nosso método `String` pode chamar `Sprintf` porque as rotinas de impressão são totalmente reentrantes. Elas aceitam uma nova chamada enquanto uma chamada anterior ainda está em andamento, o que permite envolvê-las dessa forma. Porém, há um detalhe importante. Ao implementar `String`, tome cuidado para não chamar `Sprintf` de um jeito que volte ao seu método `String` indefinidamente. Isso pode acontecer se a chamada a `Sprintf` tentar imprimir o próprio receiver diretamente como string, pois a formatação acaba chamando o método outra vez. É um erro comum e fácil de cometer, como mostra o exemplo.

```go
type MyString string

func (m MyString) String() string {
    return fmt.Sprintf("MyString=%s", m) // Error: will recur forever.
}
```

<!-- fala: Definimos MyString a partir de string. Dentro de seu método String, passamos o próprio valor m para Sprintf, pedindo uma string. Para formatar m, a função volta a chamar o mesmo método String. Esse ciclo se repete indefinidamente. -->

A correção também é simples. Converta o argumento para o tipo básico `string`, que não tem esse método.

```go
type MyString string
func (m MyString) String() string {
    return fmt.Sprintf("MyString=%s", string(m)) // OK: note conversion.
}
```

<!-- fala: Agora passamos a conversão de m para string. O formatador recebe uma string comum e consegue montar o texto com o prefixo MyString sem entrar de novo no método. -->

Na seção sobre [inicialização](https://go.dev/doc/effective_go#initialization), veremos outra técnica para evitar essa recursão.

Outra técnica de impressão é repassar os argumentos de uma rotina de impressão diretamente a outra. Na assinatura de `Printf`, o último parâmetro tem o tipo `...interface{}`. Isso indica que depois do formato pode vir qualquer quantidade de argumentos de qualquer tipo.

```go
func Printf(format string, v ...interface{}) (n int, err error) {
```

<!-- fala: O primeiro parâmetro é a string de formatação. Depois vem v, precedido pelos três pontos que permitem vários argumentos. Printf devolve a quantidade de bytes escritos e um possível erro. -->

Dentro de `Printf`, `v` se comporta como uma variável do tipo `[]interface{}`. Ao repassá-lo com `...` a outra função variádica, ele funciona como uma lista comum de argumentos. Veja a implementação da função `log.Println` que usamos antes. Ela repassa os argumentos diretamente a `fmt.Sprintln` para fazer a formatação.

```go
// Println prints to the standard logger in the manner of fmt.Println.
func Println(v ...interface{}) {
    std.Output(2, fmt.Sprintln(v...))  // Output takes parameters (int, string)
}
```

<!-- fala: A função Println recebe vários argumentos em v. Ela os repassa a Sprintln para montar a mensagem. Depois chama Output no logger padrão com dois argumentos, o número dois e a string formatada. -->

Na chamada interna a `Sprintln`, escrevemos `...` depois de `v` para dizer ao compilador que trate `v` como uma lista de argumentos. Sem os três pontos, ele passaria o slice `v` inteiro como um único argumento.

Ainda há mais recursos de impressão do que vimos aqui. Para conhecer os detalhes, consulte a documentação do pacote `fmt` no `godoc`.

Aliás, um parâmetro com `...` também pode exigir um tipo específico. Por exemplo, use `...int` para uma função que escolhe o menor número de uma lista de inteiros.

```go
func Min(a ...int) int {
    min := int(^uint(0) >> 1)  // largest int
    for _, i := range a {
        if i < min {
            min = i
        }
    }
    return min
}
```

<!-- fala: A função Min começa com o maior inteiro que cabe em um int. Percorre todos os argumentos e, sempre que encontra um número menor, atualiza o mínimo. No fim, devolve o menor valor encontrado. -->

<a name="append"></a>
### Append

Agora temos a informação que faltava para entender o projeto da função nativa `append`. A assinatura dela é diferente da função `Append` que escrevemos antes. Em uma representação esquemática, ela fica assim.

```go
func append(slice []T, elements ...T) []T
```

<!-- fala: O primeiro argumento é um slice de elementos do tipo T. Depois dele, podemos passar vários elementos desse mesmo tipo. O resultado também é um slice de T. -->

Aqui, *T* representa um tipo qualquer. Na época em que esse exemplo foi escrito, Go não permitia escrever uma função comum em que o tipo `T` fosse determinado por quem faz a chamada. É nesse contexto que o texto explica por que `append` é uma função nativa com suporte do compilador. Hoje, Go também oferece parâmetros de tipo para escrever funções genéricas.

A função `append` acrescenta os elementos ao fim do slice e devolve o resultado. É preciso devolver esse resultado porque, assim como na nossa implementação de `Append`, o array subjacente pode mudar. Veja um exemplo simples.

```go
x := []int{1,2,3}
x = append(x, 4, 5, 6)
fmt.Println(x)
```

<!-- fala: O slice x começa com um, dois e três. Acrescentamos quatro, cinco e seis com append e guardamos o slice devolvido na própria variável x. Em seguida, imprimimos o resultado. -->

O trecho imprime `[1 2 3 4 5 6]`. Assim, `append` se parece um pouco com `Printf` ao reunir uma quantidade arbitrária de argumentos.

E se quisermos fazer o mesmo que nossa função `Append` e acrescentar um slice a outro? É só usar `...` no ponto da chamada, como fizemos antes ao repassar os argumentos dentro da chamada a `Output`. O trecho a seguir produz a mesma saída do anterior.

```go
x := []int{1,2,3}
y := []int{4,5,6}
x = append(x, y...)
fmt.Println(x)
```

<!-- fala: Agora quatro, cinco e seis já estão em outro slice, chamado y. Ao escrever os três pontos depois de y, passamos seus elementos separadamente para append. O slice x volta a conter os números de um a seis. -->

Sem esses `...`, o código não compilaria por causa da incompatibilidade de tipos. O tipo de `y` é um slice de inteiros, e ali se espera um `int`.

<a name="initialization"></a>
## Inicialização

À primeira vista, a inicialização em Go parece bastante com a de C ou C++, mas oferece mais possibilidades. Durante a inicialização, você pode montar estruturas complexas. A linguagem cuida da ordem correta entre os objetos que precisam ser inicializados, inclusive quando pertencem a pacotes diferentes.

<a name="constants"></a>
### Constantes

Em Go, constantes são exatamente o que o nome diz. São criadas durante a compilação, mesmo quando definidas localmente em funções. Só podem representar números, caracteres, também chamados de runas, strings ou booleanos. Como precisam estar disponíveis na compilação, as expressões que as definem também precisam ser constantes e poder ser avaliadas pelo compilador. Por exemplo, `1<<3` é uma expressão constante. Já `math.Sin(math.Pi/4)` não é, pois a chamada a `math.Sin` precisa acontecer durante a execução.

Em Go, usamos o enumerador `iota` para criar constantes enumeradas. Como `iota` pode fazer parte de uma expressão e o Go permite repetir expressões implicitamente, é fácil construir conjuntos de valores mais elaborados.

```go
type ByteSize float64

const (
	_           = iota // ignore first value by assigning to blank identifier
	KB ByteSize = 1 << (10 * iota)
	MB
	GB
	TB
	PB
	EB
	ZB
	YB
)
```

<!-- fala: Definimos ByteSize a partir de um número de ponto flutuante de sessenta e quatro bits. O identificador em branco descarta o primeiro valor de iota, o zero. Para KB, deslocamos o número um dez bits à esquerda e chegamos a mil e vinte e quatro. A cada linha, iota aumenta em um e a expressão se repete, multiplicando a unidade anterior por mil e vinte e quatro até chegar a YB. -->

Poder definir um método como `String` em um tipo criado por você permite que valores dos mais variados tipos cuidem automaticamente da própria formatação na impressão. Embora o uso mais comum seja com structs, a técnica também serve para tipos escalares, como o tipo de ponto flutuante `ByteSize`.

```go
func (b ByteSize) String() string {
	switch {
	case b >= YB:
		return fmt.Sprintf("%.2fYB", b/YB)
	case b >= ZB:
		return fmt.Sprintf("%.2fZB", b/ZB)
	case b >= EB:
		return fmt.Sprintf("%.2fEB", b/EB)
	case b >= PB:
		return fmt.Sprintf("%.2fPB", b/PB)
	case b >= TB:
		return fmt.Sprintf("%.2fTB", b/TB)
	case b >= GB:
		return fmt.Sprintf("%.2fGB", b/GB)
	case b >= MB:
		return fmt.Sprintf("%.2fMB", b/MB)
	case b >= KB:
		return fmt.Sprintf("%.2fKB", b/KB)
	}
	return fmt.Sprintf("%.2fB", b)
}
```

<!-- fala: O método String compara o tamanho com as unidades da maior para a menor. Assim que encontra uma unidade que cabe no valor, divide por ela e escreve o resultado com duas casas decimais e a sigla correspondente. Se o tamanho for menor que um KB, o método mostra o valor em bytes. -->

A expressão `YB` é impressa como `1.00YB`, enquanto `ByteSize(1e13)` aparece como `9.09TB`.

Aqui, o uso de `Sprintf` para implementar o método `String` de `ByteSize` é seguro e evita recursão infinita. Desta vez, o motivo é o formato `%f` passado a `Sprintf`, sem precisar de uma conversão. A função `Sprintf` só chama o método `String` quando quer uma string. O formato `%f` pede um valor de ponto flutuante.

<a name="variables"></a>
### Variáveis

Você pode inicializar variáveis da mesma forma que constantes, com a possibilidade adicional de usar como inicializador uma expressão geral calculada durante a execução.

```go
var (
    home   = os.Getenv("HOME")
    user   = os.Getenv("USER")
    gopath = os.Getenv("GOPATH")
)
```

<!-- fala: Um bloco var declara três variáveis. Cada uma recebe o resultado de uma chamada a Getenv do pacote os. Assim, lemos do ambiente o diretório pessoal, o nome de usuário e o caminho configurado para o Go. -->

<a name="init"></a>
### A função init

Por fim, cada arquivo de código-fonte pode definir sua própria função `init` sem parâmetros para preparar o estado necessário. Na verdade, um arquivo pode ter várias funções `init`. E “por fim” aqui é literal. A chamada de `init` ocorre depois da avaliação dos inicializadores de todas as declarações de variáveis do pacote. Esses inicializadores, por sua vez, só são avaliados depois da inicialização de todos os pacotes importados.

Além de fazer inicializações que não podem ser expressas como declarações, é comum usar funções `init` para verificar se o estado do programa está correto e ajustá-lo, se necessário, antes de começar a execução propriamente dita.

```go
func init() {
    if user == "" {
        log.Fatal("$USER not set")
    }
    if home == "" {
        home = "/home/" + user
    }
    if gopath == "" {
        gopath = home + "/go"
    }
    // gopath may be overridden by --gopath flag on command line.
    flag.StringVar(&gopath, "gopath", gopath, "override default GOPATH")
}
```

<!-- fala: Se faltar o nome do usuário, a função registra um erro fatal. Se o diretório pessoal estiver vazio, monta o caminho com o nome do usuário. Se faltar GOPATH, usa a pasta go dentro do diretório pessoal. Por fim, registra uma opção de linha de comando que permite substituir esse caminho padrão. -->

<a name="methods"></a>
## Métodos

<a name="pointers_vs_values"></a>
### Ponteiros e valores

Como vimos com `ByteSize`, você pode definir métodos para qualquer tipo nomeado que você declare, com exceção de um tipo cujo tipo base seja ponteiro ou interface. O receiver não precisa ser uma struct.

Na discussão sobre slices, escrevemos uma função `Append`. Podemos transformá-la em um método de um tipo de slice. Primeiro, declaramos um tipo nomeado ao qual possamos associar o método. Em seguida, usamos um valor desse tipo como receiver.

```go
type ByteSlice []byte

func (slice ByteSlice) Append(data []byte) []byte {
    // Body exactly the same as the Append function defined above.
}
```

<!-- fala: Damos o nome ByteSlice a um tipo baseado em slice de bytes. Append passa a ser um método cujo receiver é um ByteSlice e que recebe os dados extras como argumento. O corpo é o mesmo da função anterior. -->

Isso ainda exige que o método devolva o slice atualizado. Para simplificar, podemos redefini-lo para receber um *ponteiro* para `ByteSlice` como receiver. Assim, o método consegue substituir o slice de quem fez a chamada.

```go
func (p *ByteSlice) Append(data []byte) {
    slice := *p
    // Body as above, without the return.
    *p = slice
}
```

<!-- fala: O receiver p agora aponta para um ByteSlice. Copiamos o descritor apontado por p para uma variável local, fazemos a mesma operação de acrescentar dados e gravamos o descritor atualizado de volta no endereço de p. -->

Na verdade, dá para melhorar ainda mais. Podemos modificar a função para ter a forma de um método `Write` padrão.

```go
func (p *ByteSlice) Write(data []byte) (n int, err error) {
    slice := *p
    // Again as above.
    *p = slice
    return len(data), nil
}
```

<!-- fala: O método Write recebe os bytes, atualiza o slice por meio do ponteiro e devolve dois resultados. O primeiro é o comprimento dos dados escritos. O segundo é nil, indicando que não houve erro. -->

Com isso, o tipo `*ByteSlice` satisfaz a interface padrão `io.Writer`, o que é bem útil. Por exemplo, podemos direcionar a impressão para ele.

```go
    var b ByteSlice
    fmt.Fprintf(&b, "This hour has %d days\n", 7)
```

<!-- fala: Declaramos um ByteSlice chamado b e passamos seu endereço a Fprintf como destino. O texto formatado em inglês, que diz que esta hora tem sete dias, vai para o slice de bytes. -->

Passamos o endereço de um `ByteSlice` porque só `*ByteSlice` satisfaz `io.Writer`. A regra para receivers por ponteiro e por valor é a seguinte. Métodos com receiver por valor podem ser chamados tanto em ponteiros quanto em valores. Métodos com receiver por ponteiro só podem ser chamados em ponteiros.

Essa regra existe porque métodos com receiver por ponteiro podem alterar o próprio receiver. Se fossem chamados sobre uma cópia do valor, as modificações seriam descartadas. A linguagem impede esse engano, mas oferece uma conveniência. Quando o valor é endereçável, Go cuida do caso comum de chamar um método de ponteiro em um valor e insere o operador de endereço automaticamente. No exemplo, a variável `b` é endereçável. Por isso, podemos chamar o método `Write` usando apenas `b.Write`. O compilador reescreve a chamada para usar `(&b).Write`.

Aliás, a ideia de implementar `Write` sobre um slice de bytes é central na implementação de `bytes.Buffer`.

<a name="interfaces_and_types"></a>
## Interfaces e outros tipos

<a name="interfaces"></a>
### Interfaces

As interfaces em Go permitem especificar o comportamento de um objeto. Se algo sabe fazer *isso*, então pode ser usado *aqui*. Já vimos dois exemplos simples. Um método `String` permite personalizar a impressão, e `Fprintf` pode enviar a saída a qualquer valor com um método `Write` de assinatura adequada. Interfaces com um ou dois métodos são comuns em Go. Normalmente recebem um nome derivado do método, como `io.Writer` para algo que implementa `Write`.

Um tipo pode implementar várias interfaces. Por exemplo, se uma coleção implementar `sort.Interface`, as rotinas do pacote `sort` conseguem ordená-la. Essa interface reúne os métodos `Len() int`, `Less(i, j int) bool` e `Swap(i, j int)`. A mesma coleção pode ter também um formatador personalizado. No exemplo a seguir, criado para ilustrar essa ideia, `Sequence` atende aos dois requisitos.

```go
type Sequence []int

// Methods required by sort.Interface.
func (s Sequence) Len() int {
	return len(s)
}
func (s Sequence) Less(i, j int) bool {
	return s[i] < s[j]
}
func (s Sequence) Swap(i, j int) {
	s[i], s[j] = s[j], s[i]
}

// Copy returns a copy of the Sequence.
func (s Sequence) Copy() Sequence {
	copy := make(Sequence, 0, len(s))
	return append(copy, s...)
}

// Method for printing - sorts the elements before printing.
func (s Sequence) String() string {
	s = s.Copy() // Make a copy; don't overwrite argument.
	sort.Sort(s)
	str := "["
	for i, elem := range s { // Loop is O(N²); will fix that in next example.
		if i > 0 {
			str += " "
		}
		str += fmt.Sprint(elem)
	}
	return str + "]"
}
```

<!-- fala: Sequence é um tipo baseado em um slice de inteiros. O método Len informa o comprimento, Less compara duas posições e Swap troca os elementos de lugar. Copy cria uma cópia. O método String usa essa cópia para ordenar sem alterar o original. Depois, junta os elementos entre colchetes, separados por espaços. Esse laço de concatenação tem custo quadrático, que vamos corrigir no próximo exemplo. -->

<a name="conversions"></a>
### Conversões

O método `String` de `Sequence` está refazendo o trabalho que `Sprint` já faz com slices. Além disso, o custo de O(N²) é alto. Podemos aproveitar o trabalho de `Sprint` e ainda ganhar velocidade se convertermos `Sequence` em um `[]int` comum antes da chamada.

```go
func (s Sequence) String() string {
    s = s.Copy()
    sort.Sort(s)
    return fmt.Sprint([]int(s))
}
```

<!-- fala: Primeiro fazemos e ordenamos a cópia. Depois a tratamos como um slice comum de inteiros e deixamos Sprint cuidar da formatação. O laço que concatenava as strings desaparece. -->

Esse método é mais um exemplo da técnica de conversão para chamar funções como `Sprintf` com segurança de dentro de `String`. Se ignorarmos o nome, os tipos `Sequence` e `[]int` são iguais. Por isso, é permitido fazer a conversão entre eles. Nesse caso, a conversão não cria novos dados. Apenas trata temporariamente o valor existente como se ele tivesse outro tipo. Outras conversões válidas, como a de inteiro para ponto flutuante, criam de fato um novo valor.

Em programas Go, é comum converter o tipo de uma expressão para ganhar acesso a outro conjunto de métodos. Por exemplo, com o tipo já existente `sort.IntSlice`, podemos reduzir o exemplo inteiro ao trecho a seguir.

```go
type Sequence []int

// Method for printing - sorts the elements before printing
func (s Sequence) String() string {
    s = s.Copy()
    sort.IntSlice(s).Sort()
    return fmt.Sprint([]int(s))
}
```

<!-- fala: Depois de copiar a sequência, convertemos o slice para o tipo IntSlice do pacote sort e chamamos o método Sort. Para imprimir, fazemos outra conversão, agora para um slice comum de inteiros. Cada tipo oferece uma parte do trabalho. -->

Agora, em vez de fazer `Sequence` implementar várias interfaces, uma para ordenação e outra para impressão, aproveitamos a possibilidade de converter os mesmos dados entre vários tipos, `Sequence`, `sort.IntSlice` e `[]int`. Cada um cuida de uma parte do trabalho. Na prática, esse uso é mais raro, mas pode funcionar bem.

<a name="interface_conversions"></a>
### Conversões de interfaces e asserções de tipo

Os [type switches](https://go.dev/doc/effective_go#type_switch) são uma forma de conversão. Eles recebem uma interface e, em certo sentido, convertem seu valor para o tipo de cada `case` correspondente no `switch`. Veja uma versão simplificada de como o código por trás de `fmt.Printf` usa um type switch para transformar um valor em string. Se o valor já for uma string, queremos a string que a interface guarda. Se ele tiver um método `String`, queremos o resultado da chamada a esse método.

```go
type Stringer interface {
    String() string
}

var value interface{} // Value provided by caller.
switch str := value.(type) {
case string:
    return str
case Stringer:
    return str.String()
}
```

<!-- fala: Definimos a interface Stringer com o método String, que devolve uma string. O switch examina o tipo dinâmico do valor recebido. No caso de string, devolvemos o próprio texto. Se o valor implementar Stringer, chamamos o método String e devolvemos o resultado. -->

O primeiro caso encontra um valor de tipo concreto. O segundo converte a interface em outra interface. É perfeitamente válido misturar tipos dessa forma.

E se só estivermos interessados em um tipo? Digamos que saibamos que o valor contém uma `string` e só queiramos extraí-la. Um type switch com um único caso serviria, mas também podemos usar uma *asserção de tipo*, ou *type assertion*. Ela recebe um valor de interface e extrai dele um valor do tipo que indicamos explicitamente. A sintaxe vem da abertura de um type switch. No lugar da palavra-chave `type`, escrevemos o tipo específico.

```go
value.(typeName)
```

<!-- fala: Depois do valor da interface, escrevemos um ponto e, entre parênteses, o nome do tipo que queremos obter. -->

O resultado é um novo valor com o tipo estático `typeName`. Esse tipo precisa ser o tipo concreto guardado na interface ou outra interface para a qual o valor possa ser convertido. Para extrair a string que sabemos estar no valor, podemos escrever o seguinte.

```go
str := value.(string)
```

<!-- fala: Declaramos str e usamos a asserção de tipo com string entre parênteses. Se o tipo dinâmico for string, str recebe o texto que a interface guarda. -->

Porém, se o valor não contiver uma string, haverá um erro durante a execução, um panic que pode encerrar o programa. Para se proteger, use a forma *comma ok* e teste com segurança se o valor é uma string.

```go
str, ok := value.(string)
if ok {
    fmt.Printf("string value is: %q\n", str)
} else {
    fmt.Printf("value is not a string\n")
}
```

<!-- fala: A asserção agora devolve também o booleano ok. Se for verdadeiro, mostramos a string entre aspas. Caso contrário, imprimimos uma mensagem informando que o valor não é uma string, sem interromper o programa. -->

Se a asserção de tipo falhar, `str` ainda existirá e será do tipo string, mas conterá o valor zero desse tipo, uma string vazia.

Para ilustrar essa possibilidade, veja uma instrução `if` com `else` equivalente ao type switch do começo desta seção.

```go
if str, ok := value.(string); ok {
    return str
} else if str, ok := value.(Stringer); ok {
    return str.String()
}
```

<!-- fala: O primeiro if tenta obter uma string e, em caso de sucesso, devolve esse valor. Se falhar, o segundo teste tenta obter uma interface Stringer. Se der certo, o código chama o método String e devolve o texto produzido. -->

<a name="generality"></a>
### Generalidade

Se um tipo existe só para implementar uma interface e nunca terá outros métodos exportados além dos previstos nela, não há necessidade de exportar o próprio tipo. Exportar apenas a interface deixa claro que o comportamento relevante do valor se limita ao descrito por ela. Também evita ter de repetir a documentação a cada implementação de um método comum.

Nesses casos, o construtor deve devolver um valor de interface em vez de expor o tipo que a implementa. Por exemplo, nas bibliotecas de hash, tanto `crc32.NewIEEE` quanto `adler32.New` devolvem o tipo de interface `hash.Hash32`. Para substituir o algoritmo Adler-32 pelo CRC-32 em um programa Go, basta mudar a chamada ao construtor. A troca de algoritmo não afeta o restante do código.

Uma abordagem parecida permite separar os algoritmos de cifra de fluxo dos vários pacotes `crypto` das cifras de bloco que eles combinam. A interface `Block` do pacote `crypto/cipher` especifica o comportamento de uma cifra de bloco, que criptografa um bloco de dados por vez. De forma semelhante ao que acontece no pacote `bufio`, podemos usar os pacotes de cifras que implementam essa interface para construir cifras de fluxo representadas pela interface `Stream`, sem conhecer os detalhes da criptografia de cada bloco.

Veja como são as interfaces de `crypto/cipher`.

```go
type Block interface {
    BlockSize() int
    Encrypt(dst, src []byte)
    Decrypt(dst, src []byte)
}

type Stream interface {
    XORKeyStream(dst, src []byte)
}
```

<!-- fala: A interface Block exige um método para consultar o tamanho do bloco e dois para criptografar e descriptografar. Eles recebem slices de bytes para o destino e a origem. A interface Stream exige um único método, XORKeyStream, que também recebe destino e origem. -->

Veja a definição de um fluxo no modo contador, ou CTR, que transforma uma cifra de bloco em uma cifra de fluxo. Repare como os detalhes da cifra de bloco ficam abstraídos.

```go
// NewCTR returns a Stream that encrypts/decrypts using the given Block in
// counter mode. The length of iv must be the same as the Block's block size.
func NewCTR(block Block, iv []byte) Stream
```

<!-- fala: A função NewCTR recebe uma implementação de Block e um slice de bytes para o vetor de inicialização. O comprimento desse vetor precisa coincidir com o tamanho do bloco. O resultado tem o tipo de interface Stream. -->

`NewCTR` pode trabalhar com qualquer implementação de `Block` e produzir um `Stream` sem ficar preso a um algoritmo específico de criptografia ou a uma fonte de dados. Como os construtores devolvem valores de interface, trocar o modo CTR por outro modo de criptografia exige uma alteração localizada. Você precisa mudar as chamadas aos construtores, mas o código ao redor só lida com o resultado como um `Stream`. Para ele, a diferença passa despercebida.

<a name="interface_methods"></a>
### Interfaces e métodos

Como é possível associar métodos a quase qualquer tipo, quase qualquer tipo pode satisfazer uma interface. Um bom exemplo está no pacote `http`, que define a interface `Handler`. Qualquer objeto que implemente `Handler` pode atender a requisições HTTP.

```go
type Handler interface {
    ServeHTTP(ResponseWriter, *Request)
}
```

<!-- fala: A interface Handler tem um método só, ServeHTTP. Ele recebe um ResponseWriter para enviar a resposta e um ponteiro para Request com a requisição recebida. -->

`ResponseWriter` também é uma interface. Ela oferece os métodos necessários para devolver uma resposta ao cliente. Entre eles está o método padrão `Write`. Assim, um `http.ResponseWriter` pode ser usado em qualquer lugar que aceite um `io.Writer`. Já `Request` é uma struct com a representação da requisição do cliente depois de analisada.

Para simplificar, vamos deixar de lado as requisições POST e supor que todas as requisições HTTP sejam GET. Essa simplificação não afeta a maneira de configurar os handlers. Veja uma implementação simples de um handler que conta as visitas à página.

```go
// Simple counter server.
type Counter struct {
    n int
}

func (ctr *Counter) ServeHTTP(w http.ResponseWriter, req *http.Request) {
    ctr.n++
    fmt.Fprintf(w, "counter = %d\n", ctr.n)
}
```

<!-- fala: A struct Counter guarda a contagem em um inteiro chamado n. O método ServeHTTP recebe um ponteiro para o contador. A cada requisição, aumenta n em um e escreve o valor atualizado na resposta com Fprintf. -->

Voltando ao tema que vínhamos discutindo, repare como `Fprintf` consegue imprimir em um `http.ResponseWriter`. Em um servidor real, seria preciso proteger `ctr.n` contra acessos concorrentes. Consulte os pacotes `sync` e `atomic` para conhecer algumas opções.

Para referência, veja como associar esse handler a um ponto na árvore de URLs do servidor.

```go
import "net/http"
...
ctr := new(Counter)
http.Handle("/counter", ctr)
```

<!-- fala: Importamos o pacote net barra http, criamos um contador com new e o registramos com http ponto Handle no caminho barra counter. As visitas a esse caminho passam pelo mesmo contador. -->

Mas por que fazer de `Counter` uma struct? Um inteiro já basta. O receiver precisa ser um ponteiro para que quem fez a chamada veja o incremento.

```go
// Simpler counter server.
type Counter int

func (ctr *Counter) ServeHTTP(w http.ResponseWriter, req *http.Request) {
    *ctr++
    fmt.Fprintf(w, "counter = %d\n", *ctr)
}
```

<!-- fala: Agora Counter é um tipo baseado em int. No método ServeHTTP, incrementamos diretamente o inteiro apontado pelo receiver e escrevemos o novo valor na resposta. Já não precisamos do campo n. -->

E se alguma parte do estado interno do programa precisar receber um aviso sempre que alguém visitar uma página? Associe um channel à página.

```go
// A channel that sends a notification on each visit.
// (Probably want the channel to be buffered.)
type Chan chan *http.Request

func (ch Chan) ServeHTTP(w http.ResponseWriter, req *http.Request) {
    ch <- req
    fmt.Fprint(w, "notification sent")
}
```

<!-- fala: Chan é um tipo de channel que transporta ponteiros para requisições HTTP. A cada visita, o método envia a requisição pelo channel e escreve na resposta que a notificação foi enviada. O comentário sugere usar um channel com buffer. -->

Por fim, digamos que queiramos mostrar em `/args` os argumentos usados ao executar o binário do servidor. É fácil escrever uma função para imprimir esses argumentos.

```go
func ArgServer() {
    fmt.Println(os.Args)
}
```

<!-- fala: A função ArgServer chama Println com os argumentos de linha de comando que estão em os ponto Args. Por enquanto, a saída vai para o terminal. -->

Como transformar isso em um servidor HTTP? Poderíamos fazer de `ArgServer` um método de algum tipo cujo valor ignoraríamos, mas há uma solução mais simples. Como podemos definir métodos para tipos que não tenham ponteiro nem interface como tipo base, também podemos definir um método para um tipo de função. O pacote `http` contém o código a seguir.

```go
// The HandlerFunc type is an adapter to allow the use of
// ordinary functions as HTTP handlers.  If f is a function
// with the appropriate signature, HandlerFunc(f) is a
// Handler object that calls f.
type HandlerFunc func(ResponseWriter, *Request)

// ServeHTTP calls f(w, req).
func (f HandlerFunc) ServeHTTP(w ResponseWriter, req *Request) {
    f(w, req)
}
```

<!-- fala: O tipo HandlerFunc representa uma função que recebe o destino da resposta e a requisição. Ele tem um método ServeHTTP. Nesse método, o próprio receiver é uma função, então o método simplesmente chama essa função com os dois argumentos. -->

`HandlerFunc` é um tipo com um método, `ServeHTTP`. Portanto, os valores desse tipo podem atender a requisições HTTP. Repare na implementação do método. O receiver é uma função, `f`, e o método chama `f`. Pode parecer estranho, mas é bem parecido com o caso em que o receiver era um channel e o método enviava um valor por ele.

Para transformar `ArgServer` em um servidor HTTP, primeiro ajustamos a assinatura da função.

```go
// Argument server.
func ArgServer(w http.ResponseWriter, req *http.Request) {
    fmt.Fprintln(w, os.Args)
}
```

<!-- fala: A função agora recebe o ResponseWriter e a requisição. Usamos Fprintln com o destino da resposta para que os argumentos do programa apareçam na página. -->

Agora `ArgServer` tem a mesma assinatura de `HandlerFunc`. Podemos convertê-la para esse tipo para acessar seus métodos, assim como convertemos `Sequence` para `IntSlice` para usar `IntSlice.Sort`. O código para registrar o handler é curto.

```go
http.Handle("/args", http.HandlerFunc(ArgServer))
```

<!-- fala: Convertemos ArgServer para o tipo http ponto HandlerFunc e registramos o valor resultante com http ponto Handle no caminho barra args. -->

Quando alguém visita `/args`, o handler registrado nessa página tem o valor `ArgServer` e o tipo `HandlerFunc`. O servidor HTTP chama o método `ServeHTTP` desse tipo com `ArgServer` como receiver. Por sua vez, esse método chama `ArgServer` por meio da expressão `f(w, req)` dentro de `HandlerFunc.ServeHTTP`. Assim, os argumentos aparecem na página.

Nesta seção, montamos um servidor HTTP a partir de uma struct, um inteiro, um channel e uma função. Tudo isso foi possível porque essas interfaces são conjuntos de métodos, e podemos definir métodos para quase qualquer tipo.

<a name="blank"></a>
## O identificador em branco

Já mencionamos algumas vezes o identificador em branco, `_`, ao falar de [laços com `for` e `range`](https://go.dev/doc/effective_go#for) e de [maps](https://go.dev/doc/effective_go#maps). Na declaração ou na atribuição, ele aceita qualquer valor de qualquer tipo e o descarta sem causar problemas. É um pouco como escrever no arquivo `/dev/null` do Unix. Ele representa um valor que só aceita escrita e serve para ocupar uma posição em que uma variável é necessária, mas o valor em si não interessa. Há outros usos além dos que já vimos.

<a name="blank_assign"></a>
### O identificador em branco em atribuições múltiplas

O uso de um identificador em branco no laço `for` com `range` é um caso particular de uma situação mais geral, a atribuição múltipla.

Se uma atribuição exige vários valores à esquerda, mas o programa não vai usar um deles, colocar o identificador em branco na posição correspondente evita criar uma variável sem utilidade e deixa claro que o valor será descartado. Ao chamar uma função que devolve um valor e um erro, por exemplo, se apenas o erro importar, use o identificador em branco para descartar o outro valor.

```go
if _, err := os.Stat(path); os.IsNotExist(err) {
    fmt.Printf("%s does not exist\n", path)
}
```

<!-- fala: A função Stat consulta o caminho recebido e devolve informações sobre o arquivo e um possível erro. O sublinhado descarta as informações do arquivo. Guardamos o erro e verificamos se ele indica que o caminho não existe. Nesse caso, imprimimos uma mensagem com o caminho. -->

Às vezes você vai encontrar código que descarta o valor de erro para ignorar a falha. Essa é uma péssima prática. Sempre verifique os erros devolvidos pelas funções. Eles estão ali por um motivo.

```go
// Bad! This code will crash if path does not exist.
fi, _ := os.Stat(path)
if fi.IsDir() {
    fmt.Printf("%s is a directory\n", path)
}
```

<!-- fala: Este é um exemplo do que evitar. Agora o código guarda as informações do arquivo e descarta o erro. Se o caminho não existir, tentar consultar se ele é um diretório vai fazer o programa falhar antes que consiga imprimir a mensagem. -->

<a name="blank_unused"></a>
### Imports e variáveis sem uso

Importar um pacote ou declarar uma variável local sem usá-la é um erro. Imports sem uso aumentam o tamanho do programa e atrasam a compilação. Uma variável inicializada e nunca usada indica, no mínimo, um cálculo desperdiçado e talvez um problema maior. Durante o desenvolvimento, porém, sobram imports e variáveis com frequência. É incômodo removê-los só para poder compilar e precisar deles de novo logo depois. O identificador em branco oferece uma saída.

Este programa ainda está pela metade. Há dois imports sem uso, `fmt` e `io`, e uma variável sem uso, `fd`. Por isso, ele não compila, mas seria bom poder verificar se o que foi escrito até aqui está correto.

```go
package main

import (
	"fmt"
	"io"
	"log"
	"os"
)

func main() {
	fd, err := os.Open("test.go")
	if err != nil {
		log.Fatal(err)
	}
	// TODO: use fd.
}
```

<!-- fala: O pacote main importa quatro pacotes. A função principal tenta abrir o arquivo test ponto go e registra um erro fatal se a abertura falhar. Falta escrever a parte que usa o arquivo aberto. Enquanto isso, o compilador reclama dos dois pacotes e da variável que ficaram sem uso. -->

Para evitar as reclamações sobre os imports sem uso, faça uma referência a um símbolo do pacote importado usando um identificador em branco. Da mesma forma, atribuir a variável `fd` ao identificador em branco elimina o erro de variável sem uso. Esta versão do programa compila.

```go
package main

import (
	"fmt"
	"io"
	"log"
	"os"
)

var _ = fmt.Printf // For debugging; delete when done.
var _ io.Reader    // For debugging; delete when done.

func main() {
	fd, err := os.Open("test.go")
	if err != nil {
		log.Fatal(err)
	}
	// TODO: use fd.
	_ = fd
}
```

<!-- fala: Logo depois dos imports, uma declaração faz referência à função Printf do pacote de formatação e outra ao tipo Reader do pacote de entrada e saída. Ambas usam o identificador em branco. Dentro da função principal, o mesmo identificador recebe a variável do arquivo aberto. Os comentários lembram que esses ajustes são temporários. -->

Por convenção, as declarações globais usadas para evitar erros de import devem vir logo depois dos imports e receber comentários. Assim, ficam fáceis de encontrar e servem de lembrete para fazer a limpeza depois.

<a name="blank_import"></a>
### Importação por efeito colateral

Um import sem uso, como `fmt` ou `io` no exemplo anterior, deve acabar sendo usado ou removido. As atribuições ao identificador em branco sinalizam que o código ainda está em desenvolvimento. Às vezes, porém, é útil importar um pacote apenas pelos efeitos colaterais, sem nenhum uso explícito. Por exemplo, na função `init`, o pacote [`net/http/pprof`](https://go.dev/pkg/net/http/pprof/) registra handlers HTTP que fornecem informações de depuração. Ele tem uma API exportada, mas a maioria dos clientes só precisa que os handlers sejam registrados e consulta os dados por uma página web. Para importar o pacote apenas pelos efeitos colaterais, dê a ele o identificador em branco como nome.

```go
import _ "net/http/pprof"
```

<!-- fala: A declaração de import usa um sublinhado antes do caminho net, http, pprof. Assim, a inicialização do pacote acontece e registra os handlers, mesmo sem uma chamada explícita a uma função do pacote. -->

Essa forma de import deixa clara a intenção de aproveitar os efeitos colaterais. Não há outro uso possível para o pacote, pois nesse arquivo ele não tem nome. Se tivesse um nome e não o usássemos, o compilador rejeitaria o programa.

<a name="blank_implements"></a>
### Verificações de interface

Como vimos na discussão sobre [interfaces](https://go.dev/doc/effective_go#interfaces_and_types), um tipo não precisa declarar explicitamente que implementa uma interface. Basta implementar os métodos dela. Na prática, a maioria das conversões para interfaces é estática e, portanto, verificada durante a compilação. Por exemplo, passar um `*os.File` para uma função que espera um `io.Reader` só compila se `*os.File` implementar a interface `io.Reader`.

Algumas verificações, porém, acontecem em tempo de execução. Um exemplo está no pacote [`encoding/json`](https://go.dev/pkg/encoding/json/), que define a interface [`Marshaler`](https://go.dev/pkg/encoding/json/#Marshaler). Quando o codificador JSON recebe um valor que implementa essa interface, chama o método de serialização do próprio valor para convertê-lo em JSON, em vez de aplicar a conversão padrão. O codificador verifica essa característica durante a execução com uma [type assertion](https://go.dev/doc/effective_go#interface_conversions) como esta.

```go
m, ok := val.(json.Marshaler)
```

<!-- fala: A verificação pergunta se o valor implementa a interface Marshaler do pacote json. A primeira variável recebe o resultado da conversão e o booleano ok informa se a verificação deu certo. -->

Se você só precisa saber se um tipo implementa uma interface, sem usar a interface em si, talvez como parte de uma verificação de erro, use o identificador em branco para ignorar o valor obtido pela type assertion.

```go
if _, ok := val.(json.Marshaler); ok {
    fmt.Printf("value %v of type %T implements json.Marshaler\n", val, val)
}
```

<!-- fala: Dentro do if, descartamos o valor convertido e guardamos apenas a indicação de sucesso. Se a resposta for positiva, uma mensagem mostra o valor original, o tipo dele e informa que esse tipo implementa Marshaler. -->

Essa situação aparece, por exemplo, quando precisamos garantir, dentro do pacote que implementa um tipo, que ele realmente satisfaz a interface. Se um tipo como [`json.RawMessage`](https://go.dev/pkg/encoding/json/#RawMessage) precisa de uma representação JSON personalizada, ele deve implementar `json.Marshaler`. No entanto, talvez não haja conversões estáticas que levem o compilador a verificar isso automaticamente. Se por descuido o tipo deixar de satisfazer a interface, o codificador JSON continuará funcionando, mas não usará a implementação personalizada. Para garantir que a implementação esteja correta, podemos incluir no pacote uma declaração global com o identificador em branco.

```go
var _ json.Marshaler = (*RawMessage)(nil)
```

<!-- fala: A declaração exige que um ponteiro nulo do tipo RawMessage possa ser atribuído a uma variável do tipo Marshaler. Como usamos o identificador em branco, só nos interessa a verificação feita pelo compilador. -->

Nessa declaração, a atribuição envolve converter um `*RawMessage` em um `Marshaler`. Isso exige que `*RawMessage` implemente `Marshaler`, condição verificada durante a compilação. Se a interface `json.Marshaler` mudar de modo incompatível, o pacote deixará de compilar e saberemos que precisa de atualização.

O identificador em branco nessa construção indica que a declaração existe apenas para verificar o tipo, sem criar uma variável. Mas não faça isso para todo tipo que satisfaz uma interface. Por convenção, só usamos essas declarações quando ainda não há conversões estáticas no código, o que é raro.

<a name="embedding"></a>
## Embedding

O Go permite “emprestar” partes de uma implementação por meio do *embedding*, a incorporação de tipos a uma struct ou interface. É uma alternativa à noção tradicional de subclasses orientada por tipos, que o Go não oferece.

Incorporar interfaces é muito simples. Já mencionamos as interfaces `io.Reader` e `io.Writer`. Veja como são definidas.

```go
type Reader interface {
    Read(p []byte) (n int, err error)
}

type Writer interface {
    Write(p []byte) (n int, err error)
}
```

<!-- fala: A interface Reader exige o método Read e a interface Writer exige o método Write. Cada método recebe um slice de bytes e devolve a quantidade de bytes lidos ou escritos e um possível erro. -->

O pacote `io` também exporta várias outras interfaces que descrevem objetos capazes de implementar uma combinação desses métodos. Por exemplo, `io.ReadWriter` contém tanto `Read` quanto `Write`. Poderíamos definir `io.ReadWriter` listando os dois métodos explicitamente, mas é mais fácil e expressivo incorporar as duas interfaces para formar a nova.

```go
// ReadWriter is the interface that combines the Reader and Writer interfaces.
type ReadWriter interface {
    Reader
    Writer
}
```

<!-- fala: A declaração de ReadWriter lista apenas os nomes Reader e Writer dentro da interface. Os métodos de ambas passam a fazer parte da nova interface. -->

A leitura é direta. Um `ReadWriter` pode fazer o que um `Reader` faz *e* o que um `Writer` faz. Ele reúne os métodos das interfaces incorporadas. Nesse tipo de composição de interfaces, incorporamos outras interfaces.

A mesma ideia básica se aplica às structs, mas com consequências bem mais amplas. O pacote `bufio` tem dois tipos struct, `bufio.Reader` e `bufio.Writer`. Cada um implementa a interface correspondente do pacote `io`. O pacote `bufio` também implementa um leitor e escritor com buffer. Para isso, combina um leitor e um escritor em uma única struct por meio de embedding. Ele lista os tipos dentro da struct sem dar nomes aos campos.

```go
// ReadWriter stores pointers to a Reader and a Writer.
// It implements io.ReadWriter.
type ReadWriter struct {
    *Reader  // *bufio.Reader
    *Writer  // *bufio.Writer
}
```

<!-- fala: A struct ReadWriter guarda dois ponteiros, um para o Reader e outro para o Writer do pacote bufio. Ao incorporar esses tipos, ela implementa a interface ReadWriter do pacote de entrada e saída. -->

Os elementos incorporados são ponteiros para structs e precisam, é claro, ser inicializados para apontar para structs válidas antes do uso. Poderíamos escrever a struct `ReadWriter` desta forma.

```go
type ReadWriter struct {
    reader *Reader
    writer *Writer
}
```

<!-- fala: Desta vez os dois campos têm nomes explícitos, reader e writer, cada um apontando para o tipo correspondente. -->

Nesse caso, para promover os métodos dos campos e satisfazer as interfaces de `io`, também precisaríamos definir métodos que encaminhassem as chamadas, como este.

```go
func (rw *ReadWriter) Read(p []byte) (n int, err error) {
    return rw.reader.Read(p)
}
```

<!-- fala: O método Read recebe o slice de bytes, repassa a chamada ao método Read do campo reader e devolve os resultados sem alterá-los. -->

Incorporar as structs diretamente elimina esse trabalho extra. Os métodos dos tipos incorporados vêm junto, sem código adicional. Assim, `bufio.ReadWriter` dispõe dos métodos de `bufio.Reader` e `bufio.Writer` e satisfaz as três interfaces, `io.Reader`, `io.Writer` e `io.ReadWriter`.

Há uma diferença importante entre embedding e a criação de subclasses. Quando incorporamos um tipo, seus métodos passam a ser métodos do tipo externo. Ao chamá-los, porém, o *receiver* do método continua sendo o valor do tipo interno. No nosso exemplo, chamar `Read` em um `bufio.ReadWriter` tem exatamente o mesmo efeito do método de encaminhamento que acabamos de escrever. Quem recebe a chamada é o campo `reader` do `ReadWriter`, e não o `ReadWriter` inteiro.

O embedding também pode ser uma simples conveniência. Neste exemplo, há um campo incorporado ao lado de um campo comum, com nome explícito.

```go
type Job struct {
    Command string
    *log.Logger
}
```

<!-- fala: A struct Job guarda o comando em um campo de texto chamado Command e incorpora um ponteiro para um Logger do pacote log. -->

O tipo `Job` agora dispõe de `Print`, `Printf`, `Println` e dos demais métodos de `*log.Logger`. Poderíamos ter dado um nome ao campo `Logger`, mas é desnecessário. Depois da inicialização, podemos registrar uma mensagem diretamente pelo `Job`.

```go
job.Println("starting now...")
```

<!-- fala: Chamamos Println no próprio job para registrar a mensagem de que ele está começando agora. -->

O `Logger` é um campo comum da struct `Job`. Podemos inicializá-lo da maneira habitual no construtor de `Job`.

```go
func NewJob(command string, logger *log.Logger) *Job {
    return &Job{command, logger}
}
```

<!-- fala: A função NewJob recebe o texto do comando e um ponteiro para o logger. Em seguida, devolve um ponteiro para a nova struct Job com esses dois campos preenchidos. -->

Também podemos usar um literal composto.

```go
job := &Job{command, log.New(os.Stderr, "Job: ", log.Ldate)}
```

<!-- fala: Ao montar o Job, criamos um logger que escreve na saída de erro padrão. Ele usa Job como prefixo e inclui a data nas mensagens. -->

Se precisarmos acessar diretamente um campo incorporado, o nome do tipo do campo, sem o qualificador do pacote, serve como nome do campo, assim como no método `Read` da nossa struct `ReadWriter`. Aqui, para acessar o `*log.Logger` de uma variável `job` do tipo `Job`, escreveríamos `job.Logger`. Isso é útil, por exemplo, para personalizar os métodos de `Logger`.

```go
func (job *Job) Printf(format string, args ...interface{}) {
    job.Logger.Printf("%q: %s", job.Command, fmt.Sprintf(format, args...))
}
```

<!-- fala: Definimos um método Printf no próprio Job. Ele recebe o formato e uma quantidade variável de argumentos. A chamada a Sprintf monta a mensagem. Depois o Printf do logger incorporado registra primeiro o comando entre aspas e, em seguida, a mensagem formatada. -->

A incorporação de tipos pode gerar conflitos de nomes, mas as regras para resolvê-los são simples. Primeiro, um campo ou método `X` esconde qualquer outro elemento `X` em um nível mais profundo do tipo. Se `log.Logger` tivesse um campo ou método chamado `Command`, o campo `Command` de `Job` teria prioridade.

Segundo, quando o mesmo nome aparece no mesmo nível de aninhamento, normalmente há um erro. Seria incorreto incorporar `log.Logger` se a struct `Job` já tivesse outro campo ou método chamado `Logger`. Contudo, se o nome duplicado de campos promovidos nunca for mencionado no programa fora da definição do tipo, a duplicidade não causa problema. Essa ressalva oferece alguma proteção contra alterações em tipos externos incorporados. Se alguém acrescentar a um subtipo um campo que entre em conflito com um campo de outro subtipo e nenhum dos dois for usado, não haverá problema.

<a name="concurrency"></a>
## Concorrência

<a name="sharing"></a>
### Compartilhe por meio da comunicação

Programação concorrente é um assunto amplo. Aqui só temos espaço para destacar alguns aspectos específicos do Go.

Em muitos ambientes, as sutilezas necessárias para acessar corretamente variáveis compartilhadas tornam a programação concorrente difícil. O Go incentiva outra abordagem, na qual os valores compartilhados circulam por channels e, na prática, nunca são manipulados simultaneamente por threads de execução distintas. A cada instante, apenas uma goroutine tem acesso ao valor. Quando seguimos esse modelo, o próprio projeto impede a ocorrência de *data races*, ou disputas de acesso aos dados. Para incentivar essa maneira de pensar, resumimos a ideia em um lema.

> Evite se comunicar pelo compartilhamento de memória. Compartilhe memória por meio da comunicação.

É possível levar essa abordagem longe demais. Para contar referências, por exemplo, talvez seja melhor proteger uma variável inteira com um mutex. Mas, como estratégia geral, usar channels para controlar o acesso facilita escrever programas claros e corretos.

Para entender esse modelo, pense em um programa típico com uma única thread rodando em uma CPU. Ele dispensa mecanismos de sincronização. Agora execute outra instância do mesmo tipo. Ela também dispensa sincronização. Deixe as duas se comunicarem. Se a própria comunicação fizer a sincronização, ainda não será necessário nenhum outro mecanismo. Os pipelines do Unix, por exemplo, se encaixam perfeitamente nesse modelo. Embora a abordagem do Go para a concorrência tenha origem nos *Communicating Sequential Processes* (CSP) de Hoare, também podemos vê-la como uma generalização dos pipes do Unix com segurança de tipos.

<a name="goroutines"></a>
### Goroutines

Usamos o nome *goroutines* porque os termos existentes, como threads, corrotinas e processos, trazem associações imprecisas. O modelo de uma goroutine é simples. É uma função que roda de forma concorrente com outras goroutines no mesmo espaço de endereçamento. Ela é leve, com um custo pouco maior que o de alocar espaço para a pilha. As pilhas começam pequenas, por isso custam pouco. Elas crescem conforme a necessidade, alocando e liberando espaço no *heap*.

As goroutines são distribuídas por várias threads do sistema operacional por meio de multiplexação. Assim, se uma delas bloquear, por exemplo ao esperar uma operação de entrada e saída, as outras continuam rodando. Esse projeto esconde boa parte da complexidade de criar e administrar threads.

Para executar uma chamada de função ou método em uma nova goroutine, coloque a palavra-chave `go` antes da chamada. Quando a chamada termina, a goroutine se encerra silenciosamente. O efeito lembra a notação `&` do shell do Unix para executar um comando em segundo plano.

```go
go list.Sort()  // run list.Sort concurrently; don't wait for it.
```

<!-- fala: A palavra go antes da chamada ao método Sort inicia a ordenação da lista em outra goroutine. Quem fez a chamada segue adiante sem esperar a ordenação terminar. -->

Um literal de função pode ser bem útil ao iniciar uma goroutine.

```go
func Announce(message string, delay time.Duration) {
    go func() {
        time.Sleep(delay)
        fmt.Println(message)
    }()  // Note the parentheses - must call the function.
}
```

<!-- fala: A função Announce recebe uma mensagem e um intervalo de tempo. Ela inicia uma goroutine que espera esse intervalo e depois imprime a mensagem. Repare nos parênteses ao final do literal. É preciso fazer a chamada para iniciar a execução. -->

No Go, literais de função são closures. A implementação garante que as variáveis referenciadas pela função continuem existindo enquanto estiverem em uso.

Esses exemplos têm pouca utilidade prática porque as funções não têm como sinalizar que terminaram. Para isso, precisamos de channels.

<a name="channels"></a>
### Channels

Assim como os maps, os channels são alocados com `make` e o valor resultante funciona como uma referência à estrutura de dados subjacente. Um parâmetro inteiro opcional define o tamanho do buffer do channel. O padrão é zero, que cria um channel sem buffer, ou síncrono.

```go
ci := make(chan int)            // unbuffered channel of integers
cj := make(chan int, 0)         // unbuffered channel of integers
cs := make(chan *os.File, 100)  // buffered channel of pointers to Files
```

<!-- fala: As duas primeiras declarações criam channels de inteiros sem buffer. Uma omite o tamanho e a outra informa zero. A terceira cria um channel de ponteiros para arquivos, com espaço para cem ponteiros no buffer. -->

Channels sem buffer combinam comunicação, a troca de um valor, e sincronização, a garantia de que dois cálculos, executados por goroutines, estejam em um estado conhecido.

Há vários padrões práticos de uso de channels. Vamos começar por um deles. Na seção anterior, iniciamos uma ordenação em segundo plano. Um channel pode permitir que a goroutine que iniciou a ordenação espere até que ela termine.

```go
c := make(chan int)  // Allocate a channel.
// Start the sort in a goroutine; when it completes, signal on the channel.
go func() {
    list.Sort()
    c <- 1  // Send a signal; value does not matter.
}()
doSomethingForAWhile()
<-c   // Wait for sort to finish; discard sent value.
```

<!-- fala: Criamos um channel de inteiros. Uma nova goroutine ordena a lista e, quando termina, envia um pelo channel. Enquanto isso, a goroutine original faz outro trabalho por algum tempo. Depois espera receber do channel. O valor recebido é descartado porque só interessa o sinal de conclusão. -->

Em um channel aberto, quem recebe bloqueia até haver dados para receber. Se o channel não tiver buffer, quem envia fica bloqueado até que o destinatário receba o valor. Se houver buffer, o envio só bloqueia até que o valor seja copiado para o buffer. Quando o buffer está cheio, é preciso esperar que algum destinatário retire um valor.

Um channel com buffer pode funcionar como um semáforo, por exemplo para limitar a taxa de processamento. Neste exemplo, as requisições que chegam são passadas a `handle`. Essa função envia um valor ao channel, processa a requisição e depois recebe um valor do channel para preparar o “semáforo” para o próximo consumidor. A capacidade do buffer limita o número de chamadas simultâneas a `process`.

```go
var sem = make(chan int, MaxOutstanding)

func handle(r *Request) {
    sem <- 1    // Wait for active queue to drain.
    process(r)  // May take a long time.
    <-sem       // Done; enable next request to run.
}

func Serve(queue chan *Request) {
    for {
        req := <-queue
        go handle(req)  // Don't wait for handle to finish.
    }
}
```

<!-- fala: O channel que faz o papel de semáforo tem uma capacidade máxima. Para começar, cada handler envia um ao channel e aguarda se não houver vaga. Depois processa a requisição, o que pode demorar, e retira um valor do channel para liberar a vaga. Enquanto isso, Serve lê as requisições da fila e inicia uma goroutine para cada uma, sem esperar o término do handler. -->

Quando `MaxOutstanding` handlers estão executando `process`, os próximos ficam bloqueados ao tentar enviar para o buffer cheio. Eles precisam esperar que um dos handlers em execução termine e retire um valor do buffer.

Esse projeto, porém, tem um problema. `Serve` cria uma nova goroutine para cada requisição recebida, mesmo que apenas `MaxOutstanding` delas possam executar o processamento ao mesmo tempo. Se as requisições chegarem rápido demais, o programa pode consumir recursos sem limite. Podemos resolver isso mudando `Serve` para controlar a criação das goroutines.

```go
func Serve(queue chan *Request) {
    for req := range queue {
        sem <- 1
        go func() {
            process(req)
            <-sem
        }()
    }
}
```

<!-- fala: Agora, a própria função Serve percorre a fila com range e espera conseguir enviar um valor ao semáforo antes de iniciar cada goroutine. A nova goroutine processa a requisição e libera a vaga quando termina. Assim, a espera ocorre antes da criação de outra goroutine. -->

Observe que, nas versões do Go anteriores à 1.22, esse código tem um erro. A variável do laço é compartilhada entre todas as goroutines. Veja mais detalhes na [wiki do Go](https://go.dev/wiki/LoopvarExperiment).

Outra abordagem que administra bem os recursos é iniciar um número fixo de goroutines `handle`, todas lendo do mesmo channel de requisições. A quantidade de goroutines limita as chamadas simultâneas a `process`. Essa versão de `Serve` também recebe um channel pelo qual chegará o aviso para encerrar. Depois de iniciar as goroutines, ela fica bloqueada à espera de uma mensagem nesse channel.

```go
func handle(queue chan *Request) {
    for r := range queue {
        process(r)
    }
}

func Serve(clientRequests chan *Request, quit chan bool) {
    // Start handlers
    for i := 0; i < MaxOutstanding; i++ {
        go handle(clientRequests)
    }
    <-quit  // Wait to be told to exit.
}
```

<!-- fala: Cada handler percorre o channel da fila e processa uma requisição por vez. Serve inicia o número de handlers definido pelo limite de trabalho simultâneo. Todos recebem do mesmo channel de requisições. Em seguida, Serve espera um sinal no channel quit para retornar. -->

<a name="chan_of_chan"></a>
### Channels de channels

Uma das propriedades mais importantes do Go é que um channel é um valor de primeira classe. Você pode alocá-lo e passá-lo de um lugar para outro como qualquer outro valor. Um uso comum dessa característica é implementar a demultiplexação segura e paralela, ou seja, encaminhar cada resposta ao destinatário certo.

No exemplo da seção anterior, `handle` era um handler simplificado de requisições, mas não definimos o tipo dos dados que ele tratava. Se esse tipo incluir um channel por onde enviar a resposta, cada cliente poderá fornecer seu próprio caminho de retorno. Veja uma definição esquemática do tipo `Request`.

```go
type Request struct {
    args        []int
    f           func([]int) int
    resultChan  chan int
}
```

<!-- fala: A struct Request contém um slice de inteiros com os argumentos, uma função que recebe um slice de inteiros e devolve um inteiro, e um channel de inteiros para a resposta. -->

O cliente fornece uma função e seus argumentos, além de um channel dentro do objeto de requisição para receber a resposta.

```go
func sum(a []int) (s int) {
    for _, v := range a {
        s += v
    }
    return
}

request := &Request{[]int{3, 4, 5}, sum, make(chan int)}
// Send request
clientRequests <- request
// Wait for response.
fmt.Printf("answer: %d\n", <-request.resultChan)
```

<!-- fala: A função de soma percorre os valores do slice, ignora os índices e acumula os números no resultado nomeado. O cliente monta uma requisição com três, quatro e cinco, a função de soma e um novo channel. Envia a requisição e fica à espera de uma resposta no channel que criou. A soma que ele vai imprimir é doze. -->

Do lado do servidor, só muda a função que trata as requisições.

```go
func handle(queue chan *Request) {
    for req := range queue {
        req.resultChan <- req.f(req.args)
    }
}
```

<!-- fala: O handler percorre a fila. Para cada requisição, chama a função recebida com os argumentos que vieram junto e envia o resultado pelo channel daquela mesma requisição. -->

É claro que ainda há muito a fazer para chegar a uma implementação realista. Mesmo assim, esse código já fornece a estrutura para um sistema de chamadas de procedimento remoto (RPC) paralelo, sem bloqueio e com limite de taxa, sem nenhum mutex à vista.

<a name="parallel"></a>
### Paralelização

Outra aplicação dessas ideias é distribuir um cálculo entre vários núcleos de CPU. Se pudermos dividir o cálculo em partes que rodam de forma independente, podemos paralelizá-lo e usar um channel para sinalizar o término de cada parte.

Imagine que precisamos executar uma operação de alto custo sobre um vetor de itens e que o resultado de cada item independe dos demais, como neste exemplo simplificado.

```go
type Vector []float64

// Apply the operation to v[i], v[i+1] ... up to v[n-1].
func (v Vector) DoSome(i, n int, u Vector, c chan int) {
    for ; i < n; i++ {
        v[i] += u.Op(v[i])
    }
    c <- 1    // signal that this piece is done
}
```

<!-- fala: O tipo Vector é um slice de números de ponto flutuante de sessenta e quatro bits. O método DoSome percorre uma faixa que começa no índice i e termina antes de ene. Para cada elemento, soma ao valor atual o resultado da operação. Quando termina a faixa, envia um pelo channel para avisar que concluiu sua parte. -->

Iniciamos as partes de forma independente dentro de um laço, uma por CPU. Elas podem terminar em qualquer ordem, e isso não importa. Depois de iniciar todas as goroutines, basta esvaziar o channel contando os sinais de conclusão.

```go
const numCPU = 4 // number of CPU cores

func (v Vector) DoAll(u Vector) {
    c := make(chan int, numCPU)  // Buffering optional but sensible.
    for i := 0; i < numCPU; i++ {
        go v.DoSome(i*len(v)/numCPU, (i+1)*len(v)/numCPU, u, c)
    }
    // Drain the channel.
    for i := 0; i < numCPU; i++ {
        <-c    // wait for one task to complete
    }
    // All done.
}
```

<!-- fala: O exemplo considera quatro núcleos. O método DoAll cria um channel de inteiros com espaço para quatro sinais. O buffer é opcional, mas faz sentido aqui. O primeiro laço divide o comprimento do vetor em faixas e inicia uma goroutine para cada uma. O segundo recebe um sinal por tarefa. Quando ele termina, todas as partes estão prontas. -->

Em vez de fixar o valor de `numCPU` em uma constante, podemos perguntar ao runtime qual é o valor adequado. A função [`runtime.NumCPU`](https://go.dev/pkg/runtime#NumCPU) devolve o número de CPUs lógicas disponíveis na máquina. Assim, poderíamos escrever o seguinte.

```go
var numCPU = runtime.NumCPU()
```

<!-- fala: A variável numCPU passa a receber o resultado da consulta ao runtime, em vez de assumir que toda máquina tem quatro núcleos. -->

Há também a função [`runtime.GOMAXPROCS`](https://go.dev/pkg/runtime#GOMAXPROCS), que informa ou define o número de núcleos que um programa Go pode usar simultaneamente, conforme a configuração escolhida. No ambiente descrito neste texto, o padrão é o valor de `runtime.NumCPU`. Você pode substituí-lo definindo a variável de ambiente de mesmo nome no shell ou chamando a função com um número positivo. Uma chamada com zero apenas consulta o valor. Portanto, para respeitar a configuração de recursos solicitada pelo usuário, devemos escrever o seguinte.

```go
var numCPU = runtime.GOMAXPROCS(0)
```

<!-- fala: Chamamos GOMAXPROCS com zero para consultar o limite atual sem alterá-lo. A variável numCPU recebe esse limite e pode orientar a divisão do trabalho. -->

É importante distinguir concorrência, que organiza um programa em componentes com execução independente, de paralelismo, que executa cálculos em paralelo para ganhar eficiência em várias CPUs. Os recursos de concorrência do Go facilitam estruturar alguns problemas como cálculos paralelos. Ainda assim, o Go é uma linguagem voltada à concorrência, e nem todo problema de paralelização se encaixa nesse modelo. Para uma discussão sobre a diferença, veja a palestra citada [neste artigo do blog](https://go.dev/blog/concurrency-is-not-parallelism).

<a name="leaky_buffer"></a>
### Um buffer que descarta o excedente

As ferramentas da programação concorrente podem até facilitar a expressão de ideias que, por si só, não envolvem concorrência. Este exemplo foi adaptado de um pacote de RPC. A goroutine do cliente recebe dados em um laço a partir de alguma fonte, talvez a rede. Para evitar alocar e liberar buffers repetidamente, ela mantém uma lista de buffers livres e usa um channel com buffer para representar a lista. Se o channel estiver vazio, aloca um buffer novo. Quando o buffer da mensagem estiver pronto, o cliente o envia ao servidor por `serverChan`.

```go
var freeList = make(chan *Buffer, 100)
var serverChan = make(chan *Buffer)

func client() {
    for {
        var b *Buffer
        // Grab a buffer if available; allocate if not.
        select {
        case b = <-freeList:
            // Got one; nothing more to do.
        default:
            // None free, so allocate a new one.
            b = new(Buffer)
        }
        load(b)              // Read next message from the net.
        serverChan <- b      // Send to server.
    }
}
```

<!-- fala: A lista de buffers livres é um channel com espaço para cem ponteiros. Outro channel, sem buffer, leva mensagens ao servidor. A cada volta, o cliente usa select para tentar retirar um buffer da lista. Se não houver nenhum disponível, o ramo default aloca um novo. Em seguida, a função load lê a próxima mensagem da rede e o cliente envia o buffer ao servidor. -->

O laço do servidor recebe cada mensagem do cliente, processa a mensagem e devolve o buffer à lista de livres.

```go
func server() {
    for {
        b := <-serverChan    // Wait for work.
        process(b)
        // Reuse buffer if there's room.
        select {
        case freeList <- b:
            // Buffer on free list; nothing more to do.
        default:
            // Free list full, just carry on.
        }
    }
}
```

<!-- fala: O servidor espera receber um buffer, processa o conteúdo e tenta devolver o ponteiro ao channel de buffers livres. Se a lista estiver cheia, o ramo default deixa o servidor seguir para a próxima mensagem sem esperar por uma vaga. -->

O cliente tenta obter um buffer de `freeList`. Se nenhum estiver disponível, aloca um novo. O envio do servidor a `freeList` devolve `b` à lista de livres, a menos que ela já esteja cheia. Nesse caso, o servidor simplesmente abandona o buffer para que o coletor de lixo recupere a memória. As cláusulas `default` dos comandos `select` são executadas quando nenhum outro caso está pronto. Assim, esses `select` nunca bloqueiam. Em poucas linhas, implementamos uma lista de buffers livres no estilo *leaky bucket*, que deixa escapar o excedente. O channel com buffer e o coletor de lixo cuidam da administração dos recursos.

<a name="errors"></a>
## Erros

Muitas vezes, as rotinas de uma biblioteca precisam indicar a quem fez a chamada que ocorreu um erro. Como já mencionamos, o retorno de vários valores em Go facilita devolver uma descrição detalhada do erro junto com o valor de retorno normal. É uma boa prática aproveitar esse recurso para fornecer informações detalhadas. Por exemplo, como veremos, quando `os.Open` falha, além de um ponteiro `nil`, devolve um valor de erro que descreve o que deu errado.

Por convenção, os erros têm o tipo `error`, uma interface nativa simples.

```go
type error interface {
    Error() string
}
```

<!-- fala: Para satisfazer a interface error, um tipo precisa oferecer um método chamado Error, com inicial maiúscula, que não recebe argumentos e devolve uma string. -->

Quem escreve uma biblioteca pode implementar essa interface com um modelo interno mais rico, que permita identificar o erro e conhecer seu contexto. Como mencionamos, além do retorno habitual do tipo `*os.File`, `os.Open` devolve um valor de erro. Se a abertura do arquivo funcionar, o erro será `nil`. Quando houver um problema, ele conterá um `os.PathError`.

```go
// PathError records an error and the operation and
// file path that caused it.
type PathError struct {
    Op string    // "open", "unlink", etc.
    Path string  // The associated file.
    Err error    // Returned by the system call.
}

func (e *PathError) Error() string {
    return e.Op + " " + e.Path + ": " + e.Err.Error()
}
```

<!-- fala: A struct PathError guarda três informações. A primeira é a operação, como abrir ou remover um arquivo. A segunda é o caminho do arquivo. A terceira é o erro devolvido pela chamada de sistema. O método Error reúne a operação, o caminho e a descrição do erro original em uma única string. -->

O método `Error` de `PathError` produz uma string como esta.

```text
open /etc/passwx: no such file or directory
```

<!-- fala: A mensagem indica uma tentativa de abrir o arquivo passwx dentro do diretório etc e explica que esse arquivo ou diretório não existe. Repare no xis no final do nome. -->

Um erro que inclui o nome do arquivo problemático, a operação realizada e o erro do sistema operacional que ela provocou continua útil mesmo quando a mensagem aparece longe da chamada que causou a falha. Ele informa muito mais que um simples “no such file or directory” (“arquivo ou diretório inexistente”).

Sempre que possível, a mensagem de erro deve identificar sua origem. Uma forma de fazer isso é usar um prefixo com o nome da operação ou do pacote que gerou o erro. Por exemplo, no pacote `image`, a representação em texto de um erro de decodificação por formato desconhecido é `image: unknown format`.

Quem precisa dos detalhes exatos do erro pode usar um *type switch* ou uma *type assertion* para identificar erros específicos e extrair mais informações. No caso de `PathError`, isso pode incluir examinar o campo interno `Err` em busca de falhas recuperáveis.

```go
for try := 0; try < 2; try++ {
    file, err = os.Create(filename)
    if err == nil {
        return
    }
    if e, ok := err.(*os.PathError); ok && e.Err == syscall.ENOSPC {
        deleteTempFiles()  // Recover some space.
        continue
    }
    return
}
```

<!-- fala: O laço permite até duas tentativas de criar o arquivo. Se der certo, a função retorna. Se o erro for um ponteiro para PathError e o erro interno indicar falta de espaço, o programa apaga arquivos temporários para recuperar espaço e passa à próxima tentativa. Para os outros erros, a função retorna sem tentar de novo. -->

O segundo `if` contém outra [type assertion](https://go.dev/doc/effective_go#interface_conversions). Se ela falhar, `ok` será falso e `e` será `nil`. Se der certo, `ok` será verdadeiro, o que significa que o erro tinha o tipo `*os.PathError`. Nesse caso, `e` também tem esse tipo e podemos examiná-lo para descobrir mais sobre o erro.

<a name="panic"></a>
### Panic

A forma habitual de comunicar um erro a quem fez uma chamada é devolver um `error` como valor de retorno adicional. O método `Read` em sua forma clássica é um exemplo conhecido. Ele devolve uma contagem de bytes e um `error`. Mas e se o erro for irrecuperável? Às vezes, o programa simplesmente não pode continuar.

Para esse fim, existe a função nativa `panic`, que, na prática, cria um erro de execução capaz de interromper o programa. Veremos uma ressalva na próxima seção. A função recebe um único argumento de qualquer tipo, muitas vezes uma string, para imprimir no encerramento do programa. É também uma forma de indicar que aconteceu algo que deveria ser impossível, como sair de um laço infinito.

```go
// A toy implementation of cube root using Newton's method.
func CubeRoot(x float64) float64 {
    z := x/3   // Arbitrary initial value
    for i := 0; i < 1e6; i++ {
        prevz := z
        z -= (z*z*z-x) / (3*z*z)
        if veryClose(z, prevz) {
            return z
        }
    }
    // A million iterations has not converged; something is wrong.
    panic(fmt.Sprintf("CubeRoot(%g) did not converge", x))
}
```

<!-- fala: Esta implementação didática calcula a raiz cúbica pelo método de Newton. Começa com uma estimativa arbitrária, o valor de entrada dividido por três. A cada volta, guarda a estimativa anterior e calcula uma correção. Se as duas estimativas estiverem suficientemente próximas, devolve o resultado. Se nem um milhão de iterações levar à convergência, chama panic com uma mensagem que identifica o valor de entrada. -->

Isso é apenas um exemplo. Funções de bibliotecas reais devem evitar `panic`. Se houver como contornar o problema ou neutralizar seus efeitos, é sempre melhor deixar a execução prosseguir do que derrubar o programa inteiro. Uma possível exceção ocorre durante a inicialização. Se a biblioteca realmente não conseguir se preparar para funcionar, talvez seja razoável, por assim dizer, entrar em pânico.

```go
var user = os.Getenv("USER")

func init() {
    if user == "" {
        panic("no value for $USER")
    }
}
```

<!-- fala: O código lê a variável de ambiente USER. Se a string estiver vazia, a função de inicialização chama panic com uma mensagem informando que não há valor para essa variável. -->

<a name="recover"></a>
### Recover

Quando `panic` é chamada, a execução da função atual para imediatamente. Isso também vale para chamadas implícitas provocadas por erros em tempo de execução, como acessar um índice fora dos limites de um slice ou falhar em uma type assertion. Começa então o desenrolar da pilha da goroutine, com a execução das funções adiadas por `defer` ao longo do caminho. Se o processo chegar ao topo da pilha da goroutine, o programa termina. No entanto, é possível usar a função nativa `recover` para retomar o controle da goroutine e voltar à execução normal.

Uma chamada a `recover` interrompe o desenrolar da pilha e devolve o argumento passado a `panic`. Como, durante esse processo, o único código executado é o das funções adiadas, `recover` só é útil dentro dessas funções.

Uma aplicação de `recover` é encerrar uma goroutine com falha dentro de um servidor sem derrubar as demais goroutines em execução.

```go
func server(workChan <-chan *Work) {
    for work := range workChan {
        go safelyDo(work)
    }
}

func safelyDo(work *Work) {
    defer func() {
        if err := recover(); err != nil {
            log.Println("work failed:", err)
        }
    }()
    do(work)
}
```

<!-- fala: O servidor percorre um channel de entrada e inicia uma goroutine para cada trabalho recebido. A função safelyDo agenda uma função de recuperação com defer antes de executar o trabalho. Se houver um panic, recover obtém o valor associado à falha e o código registra esse valor no log. -->

Neste exemplo, se `do(work)` provocar um panic, o resultado será registrado e a goroutine será encerrada de forma limpa, sem interferir nas demais. A closure adiada dispensa qualquer outra providência. A chamada a `recover` já trata completamente essa situação.

Como `recover` sempre devolve `nil` a menos que seja chamada diretamente por uma função adiada, o código de uma função adiada pode chamar rotinas de biblioteca que usam `panic` e `recover` sem interferência. Por exemplo, a função adiada de `safelyDo` poderia chamar uma função de log antes de chamar `recover`. O código de log rodaria normalmente, sem ser afetado pelo panic em andamento.

Com esse padrão de recuperação, a função `do` e tudo o que ela chama podem sair de uma situação problemática de forma limpa chamando `panic`. Podemos usar essa ideia para simplificar o tratamento de erros em software complexo. Vamos examinar uma versão simplificada de um pacote `regexp` que informa erros de análise sintática chamando `panic` com um tipo de erro local. A seguir estão as definições de `Error`, de um método `error` e da função `Compile`.

```go
// Error is the type of a parse error; it satisfies the error interface.
type Error string
func (e Error) Error() string {
    return string(e)
}

// error is a method of *Regexp that reports parsing errors by
// panicking with an Error.
func (regexp *Regexp) error(err string) {
    panic(Error(err))
}

// Compile returns a parsed representation of the regular expression.
func Compile(str string) (regexp *Regexp, err error) {
    regexp = new(Regexp)
    // doParse will panic if there is a parse error.
    defer func() {
        if e := recover(); e != nil {
            regexp = nil    // Clear return value.
            err = e.(Error) // Will re-panic if not a parse error.
        }
    }()
    return regexp.doParse(str), nil
}
```

<!-- fala: O pacote define um tipo Error baseado em string, com um método que satisfaz a interface de erro. Um método do tipo Regexp chama panic com esse tipo local quando há uma falha de análise. A função Compile cria uma expressão regular e prepara uma função de recuperação com defer antes de chamar o analisador. Se tudo der certo, devolve o resultado e um erro nulo. Se houver um panic, limpa o resultado e tenta converter o valor recuperado no tipo de erro local. Qualquer outro tipo faz surgir um novo panic. -->

Se `doParse` provocar um panic, o bloco de recuperação definirá o valor de retorno como `nil`. Funções adiadas podem modificar valores de retorno nomeados. Em seguida, na atribuição a `err`, o código verifica se o problema foi um erro de análise sintática com uma type assertion para o tipo local `Error`. Se o valor não tiver esse tipo, a verificação falhará e provocará um erro em tempo de execução que dará continuidade ao desenrolar da pilha como se nada o tivesse interrompido. Essa verificação garante que, diante de algo inesperado, como um índice fora dos limites, o código ainda falhe, embora estejamos usando `panic` e `recover` para tratar erros de análise.

Com o tratamento de erros pronto, o método `error` facilita comunicar erros de análise sem precisar desfazer manualmente a pilha de chamadas do analisador. Como é um método associado a um tipo, é perfeitamente válido e até natural que ele tenha o mesmo nome do tipo nativo `error`.

```go
if pos == 0 {
    re.error("'*' illegal at start of expression")
}
```

<!-- fala: Se o asterisco aparecer na posição zero, o código chama o método de erro da expressão regular para indicar que o asterisco não pode abrir a expressão. -->

Por mais útil que seja esse padrão, use-o apenas dentro de um pacote. A rotina de análise, `Parse`, transforma as chamadas internas a `panic` em valores `error`, sem expor os panics a quem usa o pacote. Essa é uma boa regra a seguir.

A propósito, esse modo de disparar um novo panic altera o valor do panic se houver um erro de fato. Mesmo assim, tanto a falha original quanto a nova aparecem no relatório de falha, deixando visível a causa do problema. Por isso, em geral essa abordagem simples basta. Afinal, o programa já está sendo interrompido. Se você quiser exibir apenas o valor original, poderá escrever um pouco mais de código para filtrar os problemas inesperados e disparar outro panic com o erro original. Fica como exercício para quem está lendo.

<a name="web_server"></a>
## Um servidor web

Vamos terminar com um programa Go completo, um servidor web. Na verdade, ele funciona como uma espécie de intermediário para outro servidor web. Na época em que o exemplo foi escrito, o Google oferecia em `chart.apis.google.com` um serviço que formatava dados automaticamente em gráficos e diagramas. Era difícil usá-lo de forma interativa porque era preciso inserir os dados na URL como uma consulta. O programa a seguir oferece uma interface mais prática para uma das formas de representar os dados. Ao receber um texto curto, ele pede ao servidor de gráficos que produza um QR Code, uma matriz de quadrados que codifica o texto. A câmera do celular pode capturar essa imagem e interpretá-la, por exemplo, como uma URL. Assim, você evita digitar o endereço no teclado pequeno do celular.

Veja o programa completo. A explicação vem logo depois.

```go
package main

import (
	"flag"
	"html/template"
	"log"
	"net/http"
)

var addr = flag.String("addr", ":1718", "http service address") // Q=17, R=18

var templ = template.Must(template.New("qr").Parse(templateStr))

func main() {
	flag.Parse()
	http.Handle("/", http.HandlerFunc(QR))
	err := http.ListenAndServe(*addr, nil)
	if err != nil {
		log.Fatal("ListenAndServe:", err)
	}
}

func QR(w http.ResponseWriter, req *http.Request) {
	templ.Execute(w, req.FormValue("s"))
}

const templateStr = `
<html>
<head>
<title>QR Link Generator</title>
</head>
<body>
{{if .}}
<img src="http://chart.apis.google.com/chart?chs=300x300&cht=qr&choe=UTF-8&chl={{.}}" />
<br>
{{.}}
<br>
<br>
{{end}}
<form action="/" name=f method="GET">
	<input maxLength=1024 size=70 name=s value="" title="Text to QR Encode">
	<input type=submit value="Show QR" name=qr>
</form>
</body>
</html>
`
```

<!-- fala: O programa importa pacotes para ler opções de linha de comando, renderizar HTML, registrar erros e servir requisições HTTP. A porta padrão é mil setecentos e dezoito. Ao iniciar, ele prepara um template chamado QR, registra um handler no caminho raiz e começa a escutar requisições. Se o servidor falhar, registra o erro e encerra. Para cada requisição, o handler lê o campo de texto chamado ésse e executa o template com esse valor. A página apresenta um formulário com um campo de até mil e vinte e quatro caracteres e um botão para mostrar o código. Quando o texto está preenchido, o HTML inclui o endereço do serviço de gráficos para pedir uma imagem de trezentos por trezentos pixels e exibe também o texto original. A geração da imagem depende do serviço externo usado nesse exemplo histórico. -->

As partes anteriores a `main` devem ser fáceis de acompanhar. A única flag define uma porta HTTP padrão para o servidor. A variável de template `templ` é onde a coisa fica interessante. Ela monta um template HTML que o servidor vai executar para exibir a página. Já voltaremos a esse ponto.

A função `main` interpreta as flags e, usando o mecanismo que discutimos acima, associa a função `QR` ao caminho raiz do servidor. Em seguida, chama `http.ListenAndServe` para iniciar o servidor. Essa chamada fica bloqueada enquanto o servidor está em execução.

A função `QR` simplesmente recebe a requisição, que contém os dados do formulário, e executa o template com o valor do campo chamado `s`.

O pacote `html/template` é poderoso. Este programa explora apenas uma pequena parte de seus recursos. Essencialmente, ele reescreve um trecho de HTML durante a execução, substituindo elementos por conteúdo derivado dos dados passados a `templ.Execute`, neste caso o valor do formulário. Dentro do texto do template (`templateStr`), os trechos delimitados por chaves duplas indicam ações do template. A parte que vai de `{{if .}}` a `{{end}}` só é executada quando o item de dados atual, representado por `.` (ponto), tem um valor não vazio. Ou seja, quando a string está vazia, essa parte é omitida.

Os dois trechos `{{.}}` indicam que os dados fornecidos ao template, a string de consulta, devem aparecer na página web. O pacote de templates HTML aplica automaticamente o escape apropriado para que o texto seja exibido com segurança.

O restante da string do template é apenas o HTML a exibir quando a página carrega. Se essa explicação foi rápida demais, consulte a [documentação](https://go.dev/pkg/html/template/) do pacote de templates para uma discussão mais detalhada.

E aí está um servidor web útil feito com poucas linhas de código e um pouco de HTML gerado a partir dos dados. Com Go, dá para fazer muita coisa em poucas linhas.
