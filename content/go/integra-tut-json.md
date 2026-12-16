JSON, sigla de *JavaScript Object Notation*, é um formato simples para trocar dados. A sintaxe lembra os objetos e as listas de JavaScript. É muito comum na comunicação com serviços que oferecem APIs pela rede, mas aparece em muitos outros contextos. A página oficial, [json.org](https://json.org), traz uma definição especialmente clara e concisa do padrão.

Com o [pacote `encoding/json/v2`](https://pkg.go.dev/encoding/json/v2), é fácil ler e escrever dados JSON em programas Go. Ele oferece uma API mais simples e padrões de comportamento melhores do que os do pacote anterior, [`encoding/json`](https://pkg.go.dev/encoding/json).

## Codificação

Para codificar dados em JSON, usamos a função [`Marshal`](https://pkg.go.dev/encoding/json/v2#Marshal).

```go
func Marshal(in any, opts ...Options) (out []byte, err error)
```

<!-- fala: Marshal recebe um valor de qualquer tipo e opções adicionais, se você quiser. Devolve um slice de bytes e um erro. -->

Considere a estrutura de dados Go `Message` abaixo.

```go
type Message struct {
	Name string
	Body string
	Time time.Time
}
```

<!-- fala: Declare Message como uma struct com os campos Name e Body, ambos strings, e Time, do tipo time ponto Time. -->

Agora considere uma instância de `Message`.

```go
m := Message{"Alice", "Hello", time.Date(2011, 1, 25, 0, 0, 0, 0, time.UTC)}
```

<!-- fala: Inicialize a variável eme com uma Message. O nome é Alice, o corpo é Hello e a data é vinte e cinco de janeiro de dois mil e onze, à meia-noite, no horário universal coordenado. -->

Podemos usar `json.Marshal` para gerar uma versão de `m` codificada em JSON.

```go
b, err := json.Marshal(m)
```

<!-- fala: Passe eme para JSON ponto Marshal. Guarde os bytes em bê e o erro em err. -->

Se tudo correr bem, `err` será `nil` e `b` será um `[]byte` que contém estes dados JSON.

```go
b == []byte(`{"Name":"Alice","Body":"Hello","Time":"2011-01-25T00:00:00Z"}`)
```

<!-- fala: O exemplo mostra o conteúdo esperado de bê. O objeto JSON tem Name igual a Alice, Body igual a Hello e Time como uma data em texto com o horário de meia-noite e a letra zê no fim indicando UTC. -->

> **Nota do Caderno** — O exemplo original usa `==` para ilustrar o conteúdo esperado. Em um programa Go, você pode comparar o conteúdo de dois slices de bytes com `bytes.Equal`.

Só é possível codificar estruturas de dados que tenham uma representação JSON válida.

- Ponteiros são codificados como os valores para os quais apontam, ou como `null` se o ponteiro for `nil`.
- Objetos JSON só aceitam strings como chaves. Por isso, para codificar um map de Go, o tipo da chave precisa ser codificável como string JSON. Um exemplo é `map[string]T`, em que `T` é qualquer tipo Go compatível com o pacote `json`.
- Não é possível codificar canais, números complexos nem funções.
- Estruturas de dados cíclicas não são aceitas.
- A documentação de [`Marshal`](https://pkg.go.dev/encoding/json/v2#Marshal) descreve todas as regras de codificação.

O pacote `json` só acessa os campos exportados de uma struct, os que começam com uma letra maiúscula. Por isso, apenas esses campos aparecem no JSON de saída.

## Decodificação

Para decodificar dados JSON, usamos a função [`Unmarshal`](https://pkg.go.dev/encoding/json/v2#Unmarshal).

```go
func Unmarshal(in []byte, out any, opts ...Options) (err error)
```

<!-- fala: Unmarshal recebe um slice de bytes, um destino e opções adicionais. A função retorna um erro. -->

Primeiro, precisamos reservar um lugar para armazenar os dados decodificados.

```go
var m Message
```

<!-- fala: Declare a variável eme do tipo Message. -->

Em seguida, chamamos `json.Unmarshal` com um `[]byte` de dados JSON e um ponteiro para `m`.

```go
err := json.Unmarshal(b, &m)
```

<!-- fala: Passe bê e o endereço de eme, indicado pelo e comercial, para JSON ponto Unmarshal. Guarde o retorno em err. -->

Se `b` contiver JSON válido e compatível com `m`, depois da chamada `err` será `nil` e os dados de `b` estarão na struct `m`. O resultado será como o da atribuição a seguir.

```go
m = Message{
	Name: "Alice",
	Body: "Hello",
	Time: time.Date(2011, 1, 25, 0, 0, 0, 0, time.UTC),
}
```

<!-- fala: A variável eme agora contém uma Message com o nome Alice, o corpo Hello e a data vinte e cinco de janeiro de dois mil e onze, à meia-noite, em UTC. -->

Como `Unmarshal` identifica os campos nos quais deve armazenar os dados decodificados? Para uma chave JSON como `"Foo"`, `Unmarshal` procura nos campos da struct de destino, nesta ordem de preferência.

- Um campo exportado com a tag `json:"Foo"`. Para saber mais sobre *struct tags*, consulte a [especificação do Go](https://go.dev/ref/spec#Struct_types).
- Um campo exportado chamado `Foo`.

O que acontece quando a estrutura dos dados JSON não corresponde exatamente ao tipo Go?

```go
b := []byte(`{"Name":"Bob","Food":"Pickle"}`)
var m Message
err := json.Unmarshal(b, &m)
```

<!-- fala: Desta vez, bê contém um JSON com Name igual a Bob e Food igual a Pickle. Declare uma Message chamada eme e use Unmarshal para decodificar esses bytes no endereço de eme. -->

`Unmarshal` só decodifica os campos que consegue encontrar no tipo de destino. Neste caso, apenas o campo `Name` de `m` será preenchido. O campo `Food` será ignorado. Esse comportamento é especialmente útil quando você quer extrair apenas alguns campos específicos de um bloco grande de JSON. Também significa que `Unmarshal` deixa intactos os campos não exportados da struct de destino.

Mas e se você não souber de antemão como os dados JSON estão organizados?

## JSON genérico com `any`

O tipo `any` representa qualquer tipo Go. `any` é definido como `interface{}`, a interface vazia, que não tem nenhum método. Todo tipo Go implementa pelo menos zero métodos e, portanto, satisfaz a interface vazia.

`any` funciona como um recipiente de uso geral.

```go
var a any
a = "a string"
a = 2011
a = 2.777
```

<!-- fala: Declare a variável a com o tipo any. Atribua primeiro o texto a string, depois o inteiro dois mil e onze e finalmente o número de ponto flutuante dois vírgula sete sete sete. A mesma variável pode receber esses três tipos. -->

Uma *type assertion* permite acessar o tipo concreto por trás da interface.

```go
r := a.(float64)
fmt.Println("the circle's area", math.Pi*r*r)
```

<!-- fala: Use uma asserção de tipo para obter de a um float de sessenta e quatro bits e guardá-lo em érre. Imprima a área do círculo, calculada como pi vezes érre vezes érre. -->

Se você não souber qual é o tipo concreto, pode descobri-lo com um *type switch*.

```go
switch v := a.(type) {
case int:
    fmt.Println("twice a is", v*2)
case float64:
    fmt.Println("the reciprocal of a is", 1/v)
case string:
    h := len(v) / 2
    fmt.Println("a swapped by halves is", v[h:]+v[:h])
default:
    // a isn't one of the types above
}
```

<!-- fala: Use switch sobre o tipo de a, guardando o valor em vê. Se for inteiro, imprima o dobro. Se for float de sessenta e quatro bits, imprima o inverso, um dividido por vê. Se for string, divida o comprimento por dois e imprima a segunda metade seguida da primeira. O caso padrão cobre os demais tipos. -->

O pacote `json` usa valores `map[string]any` e `[]any` para armazenar, respectivamente, objetos e arrays JSON arbitrários. Ele pode decodificar qualquer bloco de JSON válido em um valor simples do tipo `any`. Os tipos e valores concretos usados por padrão em Go são os seguintes.

- `bool` para valores booleanos em JSON.
- `float64` para números em JSON.
- `string` para strings em JSON.
- `nil` para o valor `null` de JSON.

## Decodifique dados de estrutura desconhecida

Considere estes dados JSON armazenados em `b`.

```go
b := []byte(`{"Name":"Wednesday","Age":6,"Parents":["Gomez","Morticia"]}`)
```

<!-- fala: O objeto traz o nome Wednesday, a idade seis e um array chamado Parents com os nomes Gomez e Morticia. -->

Mesmo sem conhecer a estrutura, podemos usar `Unmarshal` para decodificar os dados em um valor `any`.

```go
var f any
err := json.Unmarshal(b, &f)
```

<!-- fala: Declare éfe com o tipo any e passe bê e o endereço de éfe para JSON ponto Unmarshal. Guarde o erro em err. -->

Nesse ponto, o valor Go em `f` é um map com chaves do tipo string e valores que, por sua vez, ficam armazenados como `any`.

```go
f = map[string]any{
	"Name": "Wednesday",
	"Age":  6,
	"Parents": []any{
		"Gomez",
		"Morticia",
	},
}
```

<!-- fala: O map associa Name ao texto Wednesday, Age ao número seis e Parents a um slice de valores any que contém os nomes Gomez e Morticia. -->

Para acessar esses dados, podemos usar uma *type assertion* para obter o `map[string]any` que está em `f`.

```go
m := f.(map[string]any)
```

<!-- fala: Faça a asserção de que éfe contém um map com chaves string e valores any, e guarde o resultado em eme. -->

Agora podemos percorrer o map com `range` e usar um *type switch* para acessar os valores com seus tipos concretos.

```go
for k, v := range m {
	switch vv := v.(type) {
	case string:
		fmt.Println(k, "is string", vv)
	case float64:
		fmt.Println(k, "is float64", vv)
	case []any:
		fmt.Println(k, "is an array:")
		for i, u := range vv {
			fmt.Println(i, u)
		}
	default:
		fmt.Println(k, "is of a type I don't know how to handle")
	}
}
```

<!-- fala: A cada iteração, guarde a chave em cá e o valor em vê. O switch verifica o tipo do valor. Para uma string ou um número de ponto flutuante, imprima a chave, o tipo e o conteúdo. Para um slice de any, anuncie que a chave contém um array e use um segundo laço para imprimir cada índice e seu valor. Para os demais tipos, informe que o programa não sabe como tratá-los. -->

Assim, você consegue trabalhar com dados JSON desconhecidos e ainda aproveitar as vantagens da segurança de tipos.

## Tipos de referência

Vamos definir um tipo Go para guardar os dados do exemplo anterior.

```go
type FamilyMember struct {
	Name    string
	Age     int
	Parents []string
}

var m FamilyMember
err := json.Unmarshal(b, &m)
```

<!-- fala: Defina a struct Family Member com Name do tipo string, Age do tipo inteiro e Parents como um slice de strings. Declare eme do tipo Family Member e passe os bytes de bê e o endereço de eme para Unmarshal. -->

Decodificar esses dados em um valor `FamilyMember` funciona como esperado. Mas, olhando com atenção, dá para perceber algo interessante. A declaração `var` reservou espaço para uma struct `FamilyMember`. Depois passamos um ponteiro para esse valor a `Unmarshal`. Naquele momento, o campo `Parents` ainda era um slice `nil`. Para preencher `Parents`, `Unmarshal` alocou um novo slice nos bastidores. É assim que `Unmarshal` costuma trabalhar com os tipos de referência que aceita, ou seja, ponteiros, slices e maps.

Considere a decodificação para esta estrutura de dados.

```go
type Foo struct {
	Bar *Bar
}
```

<!-- fala: A struct Foo tem um campo Bar que é um ponteiro para um valor do tipo Bar. -->

Se o objeto JSON contiver o campo `Bar`, `Unmarshal` vai alocar um novo `Bar` e preencher seus dados. Caso contrário, `Bar` continuará sendo um ponteiro `nil`.

Daí surge um padrão útil. Se uma aplicação recebe alguns tipos diferentes de mensagem, você pode definir uma estrutura “receptora” como esta.

```go
type IncomingMessage struct {
	Cmd *Command
	Msg *Message
}
```

<!-- fala: Na struct Incoming Message, o campo C M D aponta para um Command. Já o campo M S G aponta para uma Message. -->

Quem envia a mensagem pode preencher o campo `Cmd`, o campo `Msg` ou ambos no objeto JSON de nível superior, conforme o tipo de mensagem que deseja comunicar. Ao decodificar o JSON em uma struct `IncomingMessage`, `Unmarshal` só aloca as estruturas de dados presentes no JSON. Para saber que mensagens processar, basta verificar se `Cmd` ou `Msg` é diferente de `nil`.

## Marshal e unmarshal em streaming

As interfaces [`io.Reader`](https://pkg.go.dev/io#Reader) e [`io.Writer`](https://pkg.go.dev/io#Writer) aparecem por toda parte em Go. Elas oferecem acesso em streaming a recursos como conexões HTTP, WebSockets ou arquivos.

As funções `MarshalWrite` e `UnmarshalRead` permitem codificar e decodificar os dados diretamente nesses fluxos, sem exigir um `[]byte` intermediário com a mensagem inteira.

```go
func MarshalWrite(out io.Writer, in any, opts ...Options) (err error)
func UnmarshalRead(in io.Reader, out any, opts ...Options) (err error)
```

<!-- fala: Marshal Write recebe um destino do tipo í ó ponto Writer, o valor a codificar e opções adicionais. Unmarshal Read recebe uma origem do tipo í ó ponto Reader, o destino dos dados e opções adicionais. Ambas retornam um erro. -->

Por exemplo, podemos gravar o resultado da codificação diretamente na saída padrão.

```go
err := json.MarshalWrite(os.Stdout, m)
```

<!-- fala: Passe ó ésse ponto Standard Out e o valor eme para JSON ponto Marshal Write e guarde o erro em err. -->

## Personalize o marshal e o unmarshal

Às vezes, o comportamento padrão de `Marshal` não faz sentido para o seu tipo. Suponha, por exemplo, que tenhamos um tipo que descreve uma versão de software.

```go
type Version struct {
	Major, Minor, Patch int64
}

v := Version{1, 2, 3}
b, err := json.Marshal(s)
```

<!-- fala: Declare a struct Version com três campos inteiros de sessenta e quatro bits, Major, Minor e Patch. Crie a variável vê com os valores um, dois e três. Para obter os bytes e o erro, passe essa variável para JSON ponto Marshal. A última linha da fonte usa ésse por engano. -->

> **Nota do Caderno** — O código original declara `v` e usa `s` na última linha. Para executar esse trecho, escreva `b, err := json.Marshal(v)`.

O resultado da codificação é `{"Major":1,"Minor":2,"Patch":3}`, como se espera pela definição da struct. Para quem vai consumir o JSON, porém, uma string de versão como `"1.2.3"` provavelmente seria mais útil.

Ao implementar a interface [`MarshalerTo`](https://pkg.go.dev/encoding/json/v2#MarshalerTo), podemos fornecer uma representação JSON personalizada. A interface [`UnmarshalerFrom`](https://pkg.go.dev/encoding/json/v2#UnmarshalerFrom) permite decodificar essa representação.

```go
type MarshalerTo interface {
	MarshalJSONTo(*jsontext.Encoder) error
}

type UnmarshalerFrom interface {
	UnmarshalJSONFrom(*jsontext.Decoder) error
}
```

<!-- fala: A interface Marshaler To exige o método Marshal JSON To, que recebe um ponteiro para um Encoder de JSON text e retorna um erro. A interface Unmarshaler From exige o método Unmarshal JSON From, que recebe um ponteiro para um Decoder de JSON text e também retorna um erro. -->

Podemos implementar esses métodos para converter a versão em texto e fazer o caminho de volta.

```go
func (v Version) MarshalJSONTo(enc *jsontext.Encoder) error {
	return json.MarshalEncode(enc, fmt.Sprintf("%d.%d.%d", v.Major, v.Minor, v.Patch))
}
```

<!-- fala: O método Marshal JSON To recebe uma versão e um encoder. Use ésse print éfe para formatar Major, Minor e Patch como três inteiros separados por pontos. Passe a string e o encoder para Marshal Encode e retorne o erro dessa chamada. -->

Com a codificação personalizada, `Version{1, 2, 3}` agora vira `"1.2.3"`.

```go
func (v *Version) UnmarshalJSONFrom(dec *jsontext.Decoder) error {
	if k := dec.PeekKind(); k != jsontext.KindString {
		// Value must be a string.
		return &json.SemanticError{JSONKind: k}
	}

	var s string
	if err := json.UnmarshalDecode(dec, &s); err != nil {
		return err
	}

	_, err := fmt.Sscanf(s, "%d.%d.%d", &v.Major, &v.Minor, &v.Patch)
	return err
}
```

<!-- fala: O método Unmarshal JSON From recebe um ponteiro para a versão e um decoder. Primeiro, consulte Peek Kind. Se o próximo valor não for uma string, retorne um erro semântico que inclua o tipo encontrado. Depois, decodifique o texto numa variável string com Unmarshal Decode e devolva qualquer erro. Por fim, use ésse scan éfe para ler os três inteiros separados por pontos, escrevendo nos endereços de Major, Minor e Patch. Ignore a contagem de itens lidos e retorne o erro da leitura. -->

Com a decodificação personalizada, `"1.2.3"` agora vira `Version{1, 2, 3}`. Esse exemplo simples exige exatamente o formato `"major.minor.patch"`. Uma implementação mais elaborada de `UnmarshalJSONFrom` poderia ser flexível e aceitar, por exemplo, versões sem os componentes `minor` e `patch`.

## Referências

Para saber mais, consulte a documentação dos pacotes [`encoding/json/v2`](https://pkg.go.dev/encoding/json/v2) e [`encoding/json/jsontext`](https://pkg.go.dev/encoding/json/jsontext).
