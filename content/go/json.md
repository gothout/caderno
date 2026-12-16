O navegador envia uma mensagem para sua API. Ela chega como texto em JSON, um formato de troca de dados com objetos, listas, números, textos, valores lógicos e `null`. Como transformar esse texto em um valor Go que o programa sabe manipular?

Este tutorial usa [encoding/json/v2](https://pkg.go.dev/encoding/json/v2), disponível diretamente a partir do [Go 1.27](https://go.dev/doc/go1.27). Confira `go version`. Quem usa Go 1.25 ou 1.26 encontra uma versão experimental, com possíveis diferenças de API. Para repetir todos os exemplos, use Go 1.27 ou superior em um módulo próprio.

## Uma mensagem de ida e volta

Em uma pasta vazia, rode `go mod init example/json`. Salve o exemplo em `main.go` e execute `go run .`.

```go
package main

import (
    "encoding/json/v2"
    "fmt"
    "log"
    "time"
)

type Message struct {
    Name string
    Body string
    Time time.Time
}

func main() {
    m := Message{"Alice", "Hello", time.Date(2011, 1, 25, 0, 0, 0, 0, time.UTC)}
    b, err := json.Marshal(m)
    if err != nil {
        log.Fatal(err)
    }
    fmt.Println(string(b))

    var received Message
    if err := json.Unmarshal(b, &received); err != nil {
        log.Fatal(err)
    }
    fmt.Println(received.Name, received.Body)
}
```

O processo de **encoding** transforma um valor em uma representação que pode ser enviada ou salva. Aqui `Marshal` devolve um `[]byte` com o JSON. Usamos `string(b)` para enxergar o texto no terminal.

```json
{"Name":"Alice","Body":"Hello","Time":"2011-01-25T00:00:00Z"}
```

No sentido inverso, o **decoding** preenche uma variável. `Unmarshal` recebe `&received` porque precisa modificar esse destino. O horário viaja como texto e volta como `time.Time`. Um campo exportado pode receber um nome diferente no JSON com uma tag, por exemplo, `` Name string `json:"name"` ``. Use a mesma grafia do nome em ambos os lados. Na versão 2, por padrão, letras maiúsculas e minúsculas fazem diferença.

Um ponteiro válido faz o encoder seguir até o valor. Um ponteiro `nil` vira `null`. As chaves de um objeto precisam ser representáveis como texto. Funções, channels e números complexos exigem uma representação definida pelo programa. Referências cíclicas também impedem uma conversão direta.

## O campo existe no JSON?

Experimente este trecho em outra função ou substitua o corpo de `main` e ajuste os imports.

```go
b := []byte(`{"Name":"Bob","Food":"Pickle"}`)
var m Message
err := json.Unmarshal(b, &m)
```

A variável nova recebe o nome Bob. O campo `Body` continua com texto vazio e `Time` mantém seu valor zero. O campo desconhecido `Food` é ignorado por padrão. Para apontar esse tipo de engano, use `json.Unmarshal(b, &m, json.RejectUnknownMembers(true))` e confira `err`. Uma operação que falha pode já ter alterado parte do destino. Valide o erro antes de usar os dados.

## Quando você conhece a estrutura

Considere a família do exemplo oficial.

```go
b := []byte(`{"Name":"Wednesday","Age":6,"Parents":["Gomez","Morticia"]}`)
```

```go
type FamilyMember struct {
	Name    string
	Age     int
	Parents []string
}

var m FamilyMember
err := json.Unmarshal(b, &m)
```

O decoder consegue criar o slice `Parents`. O acesso a `m.Parents[0]` agora devolve `"Gomez"`. Antes de usar o índice com dados reais, confira o erro e se `len(m.Parents) > 0`.

Para aceitar dois formatos de mensagem na mesma estrutura, o tutorial usa ponteiros opcionais. Considere que seu programa também declare um tipo `Command`.

```go
type IncomingMessage struct {
	Cmd *Command
	Msg *Message
}
```

Em um destino novo, o campo ausente fica `nil`. Se só um campo puder estar presente, valide essa condição depois da conversão. Um `null` explícito também pode deixar o ponteiro `nil`.

## Quando o formato é desconhecido

Use `var f any` como destino, passe `&f` a `Unmarshal` e trate o erro. Por padrão, um objeto vira `map[string]any`. Listas viram `[]any` e números viram `float64`. Uma informação numérica muito grande pode perder precisão. Para IDs com formato conhecido, declare o tipo esperado na struct.

```go
var f any
if err := json.Unmarshal(b, &f); err != nil {
    log.Fatal(err)
}
if object, ok := f.(map[string]any); ok {
    for k, value := range object {
        switch v := value.(type) {
        case string:
            fmt.Println(k, v)
        case float64:
            fmt.Println(k, "número", v)
        case []any:
            fmt.Println(k, "itens", len(v))
        }
    }
}
```

A forma `value.(type)` permite escolher o tratamento de acordo com o tipo encontrado. Para a família, a linha de `Parents` indica dois itens. A ordem das chaves do map pode mudar entre execuções.

## Arquivos e formatos personalizados

O `io.Writer` recebe bytes e o `io.Reader` fornece bytes. As funções a seguir recebem esses destinos e origens diretamente. Você pode escrever a mensagem no terminal com `json.MarshalWrite(os.Stdout, m)` e verificar o erro retornado.

```go
func MarshalWrite(out io.Writer, in any, opts ...Options) (err error)
func UnmarshalRead(in io.Reader, out any, opts ...Options) (err error)
```

E se o contrato da sua API exigir a versão do aplicativo como `"1.2.3"`? Uma struct com três campos numéricos normalmente viraria um objeto. O package permite que seu tipo controle a conversão por meio de duas interfaces.

```go
type MarshalerTo interface {
	MarshalJSONTo(*jsontext.Encoder) error
}

type UnmarshalerFrom interface {
	UnmarshalJSONFrom(*jsontext.Decoder) error
}
```

Declare `type Version struct { Major, Minor, Patch int64 }`. Acrescente `"encoding/json/jsontext"` aos imports e implemente os dois métodos fora de `main`.

```go
func (v Version) MarshalJSONTo(enc *jsontext.Encoder) error {
	return json.MarshalEncode(enc, fmt.Sprintf("%d.%d.%d", v.Major, v.Minor, v.Patch))
}
```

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

Na escrita, `MarshalEncode` envia a string ao encoder. Na leitura, `PeekKind` verifica o tipo do próximo valor sem consumi-lo. Depois `UnmarshalDecode` lê a string e `Sscanf` extrai os números. Esse exemplo didático admite mais formatos do que uma regra rigorosa de versionamento. Valide também limites e caracteres excedentes se seu contrato exigir.

## Exercício resolvido

Dentro de `main`, serialize `Version{1, 2, 3}`, recupere o valor em outra variável e compare as duas versões.

```go
v := Version{1, 2, 3}
data, err := json.Marshal(v)
if err != nil {
    log.Fatal(err)
}
var restored Version
if err := json.Unmarshal(data, &restored); err != nil {
    log.Fatal(err)
}
fmt.Println(string(data), restored == v)
```

A saída esperada é `"1.2.3" true`. Troque `data` por `[]byte("123")` na leitura para observar o erro. Um número JSON e uma string JSON são tipos diferentes, mesmo quando os dois contêm apenas dígitos.
