Um frontend de catálogo precisa pedir a lista de discos, consultar um disco pelo identificador e cadastrar outro. Vamos implementar esses três pedidos com o Gin, um framework para construir serviços HTTP em Go. Os dados ficam na memória enquanto o programa estiver aberto.

## Desenhe a API antes de programar

Em uma API REST, o endereço identifica o recurso e o método HTTP descreve a operação. Chamamos cada combinação de método e caminho de **endpoint**.

- `GET /albums` responde com uma lista JSON e status `200 OK`.
- `GET /albums/2` pede um item. Quando não há correspondência, a resposta usa `404 Not Found`.
- `POST /albums` recebe um álbum no corpo da requisição e devolve o item cadastrado com `201 Created`.

Crie um projeto separado da aula de MySQL. Os dois exemplos têm catálogos iniciais diferentes. Aqui o álbum de ID `"2"` é Jeru.

```bash
mkdir web-service-gin
cd web-service-gin
go mod init example/web-service-gin
go get github.com/gin-gonic/gin
```

## Siga uma requisição

Um **router** é o componente que associa o pedido à função responsável por ele, chamada **handler**. O trecho `router.GET("/albums/:id", getAlbumByID)` registra uma parte variável do caminho. Quando chega um pedido para `/albums/2`, a chamada `c.Param("id")` devolve a string `"2"`.

O parâmetro `c *gin.Context` dá acesso aos dados do pedido e aos métodos de resposta. `IndentedJSON` converte os valores para JSON com espaços e quebras de linha. As tags da struct `album` indicam os nomes que o frontend verá. Por exemplo, o campo Go `ID` aparece no JSON como `id`.

No cadastro, `BindJSON` tenta preencher `newAlbum`. Se o JSON for inválido, Gin já trata a falha de leitura e o handler sai com `return`. Se for válido, o handler acrescenta o objeto ao slice e o devolve.

## Experimente em sequência

Salve o exemplo original em `main.go`. Ele usa um slice global sem proteção. Faça um pedido de cada vez e mantenha o servidor em `localhost` durante esta prática. A última seção mostra como proteger o acesso simultâneo.

```go
package main

import (
	"net/http"

	"github.com/gin-gonic/gin"
)

// album represents data about a record album.
type album struct {
	ID     string  `json:"id"`
	Title  string  `json:"title"`
	Artist string  `json:"artist"`
	Price  float64 `json:"price"`
}

// albums slice to seed record album data.
var albums = []album{
	{ID: "1", Title: "Blue Train", Artist: "John Coltrane", Price: 56.99},
	{ID: "2", Title: "Jeru", Artist: "Gerry Mulligan", Price: 17.99},
	{ID: "3", Title: "Sarah Vaughan and Clifford Brown", Artist: "Sarah Vaughan", Price: 39.99},
}

func main() {
	router := gin.Default()
	router.GET("/albums", getAlbums)
	router.GET("/albums/:id", getAlbumByID)
	router.POST("/albums", postAlbums)

	router.Run("localhost:8080")
}

// getAlbums responds with the list of all albums as JSON.
func getAlbums(c *gin.Context) {
	c.IndentedJSON(http.StatusOK, albums)
}

// postAlbums adds an album from JSON received in the request body.
func postAlbums(c *gin.Context) {
	var newAlbum album

	// Call BindJSON to bind the received JSON to
	// newAlbum.
	if err := c.BindJSON(&newAlbum); err != nil {
		return
	}

	// Add the new album to the slice.
	albums = append(albums, newAlbum)
	c.IndentedJSON(http.StatusCreated, newAlbum)
}

// getAlbumByID locates the album whose ID value matches the id
// parameter sent by the client, then returns that album as a response.
func getAlbumByID(c *gin.Context) {
	id := c.Param("id")

	// Loop through the list of albums, looking for
	// an album whose ID value matches the parameter.
	for _, a := range albums {
		if a.ID == id {
			c.IndentedJSON(http.StatusOK, a)
			return
		}
	}
	c.IndentedJSON(http.StatusNotFound, gin.H{"message": "album not found"})
}
```

Execute `go run .` e mantenha o terminal aberto. Se a porta já estiver ocupada, escolha outra porta no código e ajuste os comandos de teste. Em outro terminal, faça os primeiros pedidos.

```bash
curl -i http://localhost:8080/albums
curl -i http://localhost:8080/albums/2
curl -i http://localhost:8080/albums/99
```

O parâmetro `-i` mostra também os cabeçalhos e o status. O segundo pedido deve trazer este objeto.

```json
{
        "id": "2",
        "title": "Jeru",
        "artist": "Gerry Mulligan",
        "price": 17.99
}
```

O terceiro percorre o slice inteiro sem encontrar o ID. O handler devolve `404` e um objeto com a chave `message`. Observe o `return` depois da resposta de sucesso. Ele impede que a mesma requisição também receba a mensagem de ausência.

## Cadastre Betty Carter

No Bash, rode o comando completo a seguir. O cabeçalho `Content-Type` identifica o formato do corpo enviado ao servidor.

```bash
curl http://localhost:8080/albums \
    --include \
    --header "Content-Type: application/json" \
    --request "POST" \
    --data '{"id": "4","title": "The Modern Sound of Betty Carter","artist": "Betty Carter","price": 49.99}'
```

Confira o status `201` e execute `curl -i http://localhost:8080/albums/4`. O resultado deve incluir Betty Carter. Reinicie o servidor com `Ctrl+C` e `go run .`. O mesmo pedido agora recebe `404`, pois o programa recriou o slice inicial.

## Exercício resolvido

O que acontece se dois pedidos tentarem usar o mesmo ID? A implementação inicial aceita as duas inserções. Além do problema de duplicidade, acessos simultâneos a `albums` podem causar uma **data race**, quando operações concorrentes entram em conflito na memória.

Acrescente `"sync"` aos imports e declare `var mu sync.RWMutex` junto ao slice. Esse tipo oferece uma trava compartilhada para leitura e uma trava exclusiva para escrita. No início dos dois handlers de leitura, coloque as linhas abaixo.

```go
mu.RLock()
defer mu.RUnlock()
```

Em `postAlbums`, entre a leitura de JSON e o `append`, acrescente a validação e a trava de escrita.

```go
if newAlbum.ID == "" || newAlbum.Title == "" {
    c.JSON(http.StatusBadRequest, gin.H{"message": "id and title required"})
    return
}
mu.Lock()
defer mu.Unlock()
for _, a := range albums {
    if a.ID == newAlbum.ID {
        c.JSON(http.StatusConflict, gin.H{"message": "id already exists"})
        return
    }
}
```

Reinicie o serviço e faça o mesmo `POST` duas vezes. A primeira resposta deve ser `201` e a segunda, `409 Conflict`. A verificação e a inserção ocorrem sob a mesma trava. Para reduzir o tempo que outros pedidos esperam, uma evolução possível é copiar o resultado sob a trava e liberá-la antes de escrever a resposta. Para persistir os dados entre reinicializações, use o [catálogo MySQL](database-access.md) e garanta a unicidade no próprio banco.
