Este tutorial apresenta os fundamentos da criação de uma API de serviço web RESTful com Go e o [framework web Gin](https://gin-gonic.com/en/docs/).

Você vai aproveitar melhor o tutorial se já tiver alguma familiaridade com a linguagem e as ferramentas de Go. Se este for seu primeiro contato com Go, veja uma introdução rápida em [Primeiros passos com Go](https://go.dev/doc/tutorial/getting-started).

O Gin simplifica várias tarefas de programação relacionadas à criação de aplicações web, inclusive serviços web. Neste tutorial, você vai usar o Gin para direcionar requisições, obter detalhes dessas requisições e serializar os dados das respostas em JSON.

Você vai construir um servidor de API RESTful com dois endpoints. O projeto de exemplo é um repositório de dados sobre discos antigos de jazz.

O tutorial inclui as seguintes seções.

1. Planeje os endpoints da API.
2. Crie uma pasta para o código.
3. Crie os dados.
4. Escreva um handler para retornar todos os itens.
5. Escreva um handler para adicionar um novo item.
6. Escreva um handler para retornar um item específico.

**Nota** — Para ver outros tutoriais, consulte [Tutoriais](https://go.dev/doc/tutorial/).

Para fazer este tutorial de forma interativa no Google Cloud Shell, use o link abaixo.

[Abrir no Cloud Shell](https://ide.cloud.google.com/?cloudshell_workspace=~&walkthrough_tutorial_url=https://raw.githubusercontent.com/golang/tour/master/tutorial/web-service-gin.md)

## Pré-requisitos

- **Go.** Recomendamos usar a versão mais recente do Go para acompanhar este tutorial. Veja as instruções em [Instalação do Go](https://go.dev/doc/install).
- **Uma ferramenta para editar o código.** Qualquer editor de texto que você já tenha serve.
- **Um terminal de comandos.** O Go funciona bem em qualquer terminal no Linux e no Mac. No Windows, você pode usar o PowerShell ou o cmd.
- **A ferramenta curl.** No Linux e no Mac, provavelmente já está instalada. No Windows, vem incluída desde o Windows 10 Insider build 17063. Em versões anteriores do Windows, talvez seja necessário instalá-la. Saiba mais em [A chegada do Tar e do Curl ao Windows](https://docs.microsoft.com/en-us/virtualization/community/team-blog/2017/20171219-tar-and-curl-come-to-windows).

<a name="design_endpoints"></a>
## Planeje os endpoints da API

Você vai construir uma API que dá acesso a uma loja de gravações antigas em vinil. Por isso, precisa disponibilizar endpoints que permitam a uma aplicação cliente consultar e adicionar álbuns para seus usuários.

Ao desenvolver uma API, normalmente você começa planejando os endpoints. Quem usa sua API terá mais facilidade se eles forem simples de entender.

Estes são os endpoints que você vai criar neste tutorial.

`/albums`

- `GET` — Obtém a lista de todos os álbuns em JSON.
- `POST` — Adiciona um novo álbum a partir dos dados que a requisição envia em JSON.

`/albums/:id`

- `GET` — Obtém um álbum pelo ID e retorna os dados do álbum em JSON.

Agora você vai criar uma pasta para o código.

<a name="create_folder"></a>
## Crie uma pasta para o código

Para começar, crie um projeto para o código que você vai escrever.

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

   <!-- fala: No prompt do Windows, digite cê dê, um espaço e a variável Home Path entre sinais de porcentagem. -->

2. No terminal, crie uma pasta chamada `web-service-gin` para o código.

   ```shell
   $ mkdir web-service-gin
   $ cd web-service-gin
   ```

   <!-- fala: Use mkdir web hífen service hífen gin para criar a pasta. Entre nela usando cê dê, seguido do mesmo nome. -->

3. Crie um módulo para gerenciar dependências.

   Execute o comando `go mod init` e informe o caminho do módulo que vai conter o código.

   ```shell
   $ go mod init example/web-service-gin
   go: creating new go.mod: module example/web-service-gin
   ```

   <!-- fala: Execute go mod init example barra web hífen service hífen gin. O Go confirma que criou um novo arquivo go ponto mod para o módulo. -->

   Esse comando cria um arquivo `go.mod` que vai listar as dependências que você incluir, para que possa acompanhá-las. Para saber mais sobre como dar nome a um módulo com o *module path*, consulte [Como gerenciar dependências](https://go.dev/doc/modules/managing-dependencies#naming_module).

Agora você vai definir as estruturas de dados que vai usar para trabalhar com essas informações.

<a name="create_data"></a>
## Crie os dados

Para simplificar o tutorial, você vai armazenar os dados na memória. Uma API típica trabalharia com um banco de dados.

Lembre que armazenar os dados na memória significa perder o conjunto de álbuns toda vez que você parar o servidor. O conjunto inicial será recriado quando você iniciar o servidor de novo.

#### Escreva o código

1. No editor de texto, crie um arquivo chamado `main.go` na pasta do serviço web, `web-service-gin`. É nele que você vai escrever o código Go.

2. No início de `main.go`, cole a declaração de pacote a seguir.

   ```go
   package main
   ```

   <!-- fala: A primeira linha é package main. -->

   Um programa executável independente, ao contrário de uma biblioteca, sempre fica no pacote `main`.

3. Logo abaixo da declaração do pacote, cole a definição da struct `album` a seguir. Você vai usá-la para guardar os dados de cada álbum na memória.

   As *struct tags*, como `json:"artist"`, especificam o nome que cada campo deve ter quando o conteúdo da struct for serializado em JSON. Sem essas tags, o JSON usaria os nomes dos campos da struct com inicial maiúscula, um estilo menos comum em JSON.

   ```go
   // album represents data about a record album.
   type album struct {
   	ID     string  `json:"id"`
   	Title  string  `json:"title"`
   	Artist string  `json:"artist"`
   	Price  float64 `json:"price"`
   }
   ```

   <!-- fala: Declare o tipo album como uma struct. Os campos ID, Title e Artist são strings. Price usa ponto flutuante de sessenta e quatro bits. As tags indicam que os quatro nomes devem aparecer em letras minúsculas no documento JSON. -->

4. Abaixo da declaração da struct que você acabou de acrescentar, cole o slice de structs `album` a seguir. Ele contém os dados iniciais.

   ```go
   // albums slice to seed record album data.
   var albums = []album{
   	{ID: "1", Title: "Blue Train", Artist: "John Coltrane", Price: 56.99},
   	{ID: "2", Title: "Jeru", Artist: "Gerry Mulligan", Price: 17.99},
   	{ID: "3", Title: "Sarah Vaughan and Clifford Brown", Artist: "Sarah Vaughan", Price: 39.99},
   }
   ```

   <!-- fala: Crie o slice albums com três discos. O primeiro é Blue Train, de John Coltrane, por cinquenta e seis vírgula noventa e nove. O segundo é Jeru, de Gerry Mulligan, por dezessete vírgula noventa e nove. O terceiro é Sarah Vaughan and Clifford Brown, de Sarah Vaughan, por trinta e nove vírgula noventa e nove. Os identificadores um, dois e três são strings. -->

A seguir, você vai escrever o código do primeiro endpoint.

<a name="all_items"></a>
## Escreva um handler para retornar todos os itens

Quando o cliente enviar uma requisição `GET /albums`, a resposta deve trazer todos os álbuns em JSON.

Para isso, você vai escrever duas partes.

- A lógica que prepara a resposta.
- O código que associa o caminho da requisição à sua lógica.

Essa é a ordem inversa da execução. Você acrescenta primeiro as dependências e depois o código que depende delas.

#### Escreva o código

1. Abaixo do código das structs que você adicionou na seção anterior, cole o trecho a seguir para obter a lista de álbuns.

   A função `getAlbums` cria o JSON a partir do slice de structs `album` e grava esse JSON na resposta.

   ```go
   // getAlbums responds with the list of all albums as JSON.
   func getAlbums(c *gin.Context) {
   	c.IndentedJSON(http.StatusOK, albums)
   }
   ```

   <!-- fala: Crie a função get Albums com o parâmetro cê, um ponteiro para gin ponto Context. Chame o método Indented JSON passando o status HTTP de sucesso e o slice albums. -->

   Veja o que você fez nesse trecho.

   - Escreveu uma função `getAlbums` que recebe um parâmetro [`gin.Context`](https://pkg.go.dev/github.com/gin-gonic/gin#Context). Você poderia ter dado qualquer nome à função. Nem o Gin nem o Go exigem um formato específico para esse nome.

     `gin.Context` é a parte mais importante do Gin. Ele carrega os detalhes da requisição, valida e serializa JSON e faz muito mais. Apesar da semelhança nos nomes, é diferente do pacote [`context`](https://pkg.go.dev/context/) que já vem com o Go.

   - Chamou [`Context.IndentedJSON`](https://pkg.go.dev/github.com/gin-gonic/gin#Context.IndentedJSON) para serializar os dados da struct em JSON e incluí-los na resposta.

     O primeiro argumento da função é o código de status HTTP que você quer enviar ao cliente. Aqui, você passa a constante [`StatusOK`](https://pkg.go.dev/net/http#StatusOK) do pacote `net/http` para indicar `200 OK`.

     Você pode trocar `Context.IndentedJSON` por uma chamada a [`Context.JSON`](https://pkg.go.dev/github.com/gin-gonic/gin#Context.JSON) para enviar um JSON mais compacto. Na prática, a versão com indentação facilita bastante a depuração e a diferença de tamanho costuma ser pequena.

2. Perto do início de `main.go`, logo abaixo da declaração do slice `albums`, cole o código a seguir para associar o handler ao caminho do endpoint.

   Essa associação faz com que `getAlbums` atenda às requisições para o caminho `/albums`.

   ```go
   func main() {
   	router := gin.Default()
   	router.GET("/albums", getAlbums)

   	router.Run("localhost:8080")
   }
   ```

   <!-- fala: Em main, inicialize router com gin ponto Default. Em router ponto GET, passe o caminho barra albums e a função get Albums. Use router ponto Run para escutar no endereço local, porta oito mil e oitenta. -->

   Nesse código, você fez o seguinte.

   - Inicializou um roteador do Gin com [`Default`](https://pkg.go.dev/github.com/gin-gonic/gin#Default).
   - Usou a função [`GET`](https://pkg.go.dev/github.com/gin-gonic/gin#RouterGroup.GET) para associar o método HTTP `GET` e o caminho `/albums` a uma função handler.

     Repare que você passa o *nome* da função `getAlbums`. Passar o *resultado* da função seria diferente. Para isso, você escreveria `getAlbums()`, com os parênteses.

   - Usou a função [`Run`](https://pkg.go.dev/github.com/gin-gonic/gin#Engine.Run) para ligar o roteador a um `http.Server` e iniciar o servidor.

3. Perto do início de `main.go`, logo abaixo da declaração do pacote, importe os pacotes necessários ao código que acabou de escrever.

   As primeiras linhas do código devem ficar assim.

   ```go
   package main

   import (
   	"net/http"

   	"github.com/gin-gonic/gin"
   )
   ```

   <!-- fala: Depois de package main, agrupe os imports entre parênteses. Importe net barra H T T P e GitHub ponto com, barra gin hífen gonic, barra gin. -->

4. Salve `main.go`.

#### Execute o código

1. Comece a registrar o módulo do Gin como dependência.

   Na linha de comando, use [`go get`](https://go.dev/cmd/go/#hdr-Add_dependencies_to_current_module_and_install_them) para adicionar o módulo `github.com/gin-gonic/gin` às dependências do seu módulo. Passe um ponto como argumento para pedir as dependências do código que está na pasta atual.

   ```shell
   $ go get .
   go get: added github.com/gin-gonic/gin v1.7.2
   ```

   <!-- fala: Digite go get, espaço, ponto. O exemplo confirma a inclusão da versão um ponto sete ponto dois do módulo do Gin. -->

   O Go resolveu e baixou essa dependência para atender ao `import` que você acrescentou na etapa anterior.

2. No terminal, dentro da pasta em que está `main.go`, execute o código. Passe um ponto como argumento para indicar que você quer executar o código da pasta atual.

   ```shell
   $ go run .
   ```

   <!-- fala: Digite go run, espaço, ponto. -->

   Assim que o programa começar a rodar, você terá um servidor HTTP em execução para o qual poderá enviar requisições.

3. Abra outra janela de terminal e use `curl` para enviar uma requisição ao serviço web em execução.

   ```shell
   $ curl http://localhost:8080/albums
   ```

   <!-- fala: Use curl com o endereço H T T P de localhost, porta oito mil e oitenta, seguido de barra albums. -->

   O comando deve mostrar os dados que você usou para iniciar o serviço.

   ```json
   [
           {
                   "id": "1",
                   "title": "Blue Train",
                   "artist": "John Coltrane",
                   "price": 56.99
           },
           {
                   "id": "2",
                   "title": "Jeru",
                   "artist": "Gerry Mulligan",
                   "price": 17.99
           },
           {
                   "id": "3",
                   "title": "Sarah Vaughan and Clifford Brown",
                   "artist": "Sarah Vaughan",
                   "price": 39.99
           }
   ]
   ```

   <!-- fala: A resposta é um array JSON com três objetos. Eles trazem os identificadores, títulos, artistas e preços dos três discos iniciais. Um, Blue Train, de John Coltrane, por cinquenta e seis vírgula noventa e nove. Dois, Jeru, de Gerry Mulligan, por dezessete vírgula noventa e nove. Três, Sarah Vaughan and Clifford Brown, de Sarah Vaughan, por trinta e nove vírgula noventa e nove. -->

Sua API está no ar! Na próxima seção, você vai criar outro endpoint com código para atender uma requisição `POST` que adiciona um item.

<a name="add_item"></a>
## Escreva um handler para adicionar um novo item

Quando o cliente enviar uma requisição `POST` para `/albums`, o serviço deverá acrescentar aos dados existentes o álbum descrito no corpo da requisição.

Para isso, você vai escrever duas partes.

- A lógica para adicionar o novo álbum à lista existente.
- Um trecho de código que direcione a requisição `POST` a essa lógica.

#### Escreva o código

1. Acrescente o código que adiciona os dados de um álbum à lista.

   Em algum ponto depois dos imports, cole o código abaixo. O fim do arquivo é um bom lugar, mas o Go não impõe uma ordem para declarar funções.

   ```go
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
   ```

   <!-- fala: A função post Albums recebe um ponteiro para gin ponto Context. Declare a variável new Album com o tipo album. Passe seu endereço a Bind JSON e saia da função se houver erro. Com append, acrescente o novo registro ao slice albums e guarde o slice atualizado. Use Indented JSON para devolver o status de criação e o álbum que acabou de entrar. -->

   Nesse trecho, você faz o seguinte.

   - Usa [`Context.BindJSON`](https://pkg.go.dev/github.com/gin-gonic/gin#Context.BindJSON) para preencher `newAlbum` com os dados do corpo da requisição.
   - Acrescenta ao slice `albums` a struct `album` inicializada a partir do JSON.
   - Inclui na resposta o status `201` e o JSON que representa o álbum adicionado.

2. Altere a função `main` para incluir a chamada a `router.POST`, como no exemplo abaixo.

   ```go
   func main() {
   	router := gin.Default()
   	router.GET("/albums", getAlbums)
   	router.POST("/albums", postAlbums)

   	router.Run("localhost:8080")
   }
   ```

   <!-- fala: Em main, crie o roteador com gin ponto Default e mantenha a rota GET de barra albums para get Albums. Adicione a rota POST no mesmo caminho, com a função post Albums. Por fim, mantenha Run no endereço local, porta oito mil e oitenta. -->

   Nessa alteração, você fez o seguinte.

   - Associou o método `POST` no caminho `/albums` à função `postAlbums`.

     Com o Gin, é possível associar um handler à combinação de método HTTP e caminho. Desse jeito, você pode encaminhar separadamente requisições enviadas ao mesmo caminho, de acordo com o método que o cliente usa.

#### Execute o código

1. Se o servidor da seção anterior ainda estiver rodando, interrompa a execução.

2. No terminal, dentro da pasta onde está `main.go`, execute o código.

   ```shell
   $ go run .
   ```

   <!-- fala: Digite go run, espaço, ponto, para iniciar a versão atualizada do servidor. -->

3. Em outra janela de terminal, use `curl` para enviar uma requisição ao serviço web em execução.

   ```shell
   $ curl http://localhost:8080/albums \
       --include \
       --header "Content-Type: application/json" \
       --request "POST" \
       --data '{"id": "4","title": "The Modern Sound of Betty Carter","artist": "Betty Carter","price": 49.99}'
   ```

   <!-- fala: Use curl em localhost, porta oito mil e oitenta, caminho barra albums. A opção include pede os cabeçalhos da resposta. Com header, defina o tipo de conteúdo como application barra JSON. Use request para escolher POST. Com data, envie um objeto JSON. Informe o ID quatro como texto, o título The Modern Sound of Betty Carter, a artista Betty Carter e o preço quarenta e nove vírgula noventa e nove. -->

   O comando deve exibir os cabeçalhos da resposta e o JSON do álbum adicionado.

   ```text
   HTTP/1.1 201 Created
   Content-Type: application/json; charset=utf-8
   Date: Wed, 02 Jun 2021 00:34:12 GMT
   Content-Length: 116

   {
       "id": "4",
       "title": "The Modern Sound of Betty Carter",
       "artist": "Betty Carter",
       "price": 49.99
   }
   ```

   <!-- fala: A resposta traz o status HTTP duzentos e um, Created. Os cabeçalhos indicam conteúdo JSON em UTF oito, a data e hora da resposta e, no exemplo, um tamanho de cento e dezesseis bytes. O corpo devolve o registro quatro, The Modern Sound of Betty Carter, de Betty Carter, por quarenta e nove vírgula noventa e nove. -->

4. Como na seção anterior, use `curl` para recuperar a lista completa de álbuns e confirmar que o novo álbum foi adicionado.

   ```shell
   $ curl http://localhost:8080/albums \
       --header "Content-Type: application/json" \
       --request "GET"
   ```

   <!-- fala: Volte a chamar curl no endereço local barra albums. Informe o tipo de conteúdo JSON no cabeçalho e escolha GET como método da requisição. -->

   O comando deve exibir a lista de álbuns.

   ```json
   [
           {
                   "id": "1",
                   "title": "Blue Train",
                   "artist": "John Coltrane",
                   "price": 56.99
           },
           {
                   "id": "2",
                   "title": "Jeru",
                   "artist": "Gerry Mulligan",
                   "price": 17.99
           },
           {
                   "id": "3",
                   "title": "Sarah Vaughan and Clifford Brown",
                   "artist": "Sarah Vaughan",
                   "price": 39.99
           },
           {
                   "id": "4",
                   "title": "The Modern Sound of Betty Carter",
                   "artist": "Betty Carter",
                   "price": 49.99
           }
   ]
   ```

   <!-- fala: O array agora tem quatro objetos. Continuam lá Blue Train com ID um, Jeru com ID dois e Sarah Vaughan and Clifford Brown com ID três. O último objeto é o novo álbum de Betty Carter, com ID quatro, título The Modern Sound of Betty Carter e preço quarenta e nove vírgula noventa e nove. -->

Na próxima seção, você vai acrescentar o código para atender uma requisição `GET` de um item específico.

<a name="specific_item"></a>
## Escreva um handler para retornar um item específico

Quando o cliente fizer uma requisição `GET /albums/[id]`, a resposta deve trazer o álbum cujo ID corresponde ao valor do parâmetro `id` no caminho.

Para isso, você vai fazer o seguinte.

- Acrescentar a lógica que recupera o álbum solicitado.
- Associar o caminho a essa lógica.

#### Escreva o código

1. Abaixo da função `postAlbums` que você adicionou na seção anterior, cole o código a seguir para recuperar um álbum específico.

   A função `getAlbumByID` vai extrair o ID do caminho da requisição e localizar o álbum correspondente.

   ```go
   // getAlbumByID locates the album whose ID value matches the id
   // parameter sent by the client, then returns that album as a response.
   func getAlbumByID(c *gin.Context) {
   	id := c.Param("id")

   	// Loop over the list of albums, looking for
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

   <!-- fala: A função get Album by ID recebe o contexto do Gin. Use Param para obter o parâmetro chamado id. Percorra o slice albums com for e range, ignorando o índice. Compare o ID de cada álbum com o pedido. Se forem iguais, devolva o status duzentos com o álbum em JSON e encerre o handler. Se o laço acabar sem encontrar o álbum, devolva o status quatrocentos e quatro com um objeto JSON cuja mensagem diz album not found. -->

   Veja como a função trabalha.

   - Usa [`Context.Param`](https://pkg.go.dev/github.com/gin-gonic/gin#Context.Param) para obter o parâmetro de caminho `id` da URL. Ao associar o handler ao caminho, você vai incluir ali um marcador para esse parâmetro.
   - Percorre as structs `album` no slice em busca de uma cujo campo `ID` tenha o mesmo valor do parâmetro `id`. Se encontrar, serializa a struct `album` em JSON e a envia como resposta, com o status HTTP `200 OK`.

     Como vimos antes, em um serviço real você provavelmente faria essa busca com uma consulta ao banco de dados.

   - Retorna o erro HTTP `404` com [`http.StatusNotFound`](https://pkg.go.dev/net/http#StatusNotFound) se o álbum não for encontrado.

2. Por último, altere `main` para incluir uma nova chamada a `router.GET`. Desta vez, o caminho é `/albums/:id`, como no exemplo.

   ```go
   func main() {
   	router := gin.Default()
   	router.GET("/albums", getAlbums)
   	router.GET("/albums/:id", getAlbumByID)
   	router.POST("/albums", postAlbums)

   	router.Run("localhost:8080")
   }
   ```

   <!-- fala: Crie o roteador e registre a rota GET para listar os álbuns. Depois, registre outro GET, agora no caminho barra albums, barra, dois pontos, id, usando get Album by ID. Mantenha o POST para novos álbuns e inicie o servidor no endereço local, porta oito mil e oitenta. -->

   Com essa alteração, você fez o seguinte.

   - Associou o caminho `/albums/:id` à função `getAlbumByID`. No Gin, o sinal de dois-pontos antes de uma parte do caminho indica que ela é um parâmetro.

#### Execute o código

1. Se o servidor da seção anterior ainda estiver em execução, interrompa-o.

2. No terminal, dentro da pasta onde está `main.go`, execute o código para iniciar o servidor.

   ```shell
   $ go run .
   ```

   <!-- fala: Digite go run, espaço, ponto. -->

3. Em outra janela de terminal, use `curl` para enviar uma requisição ao serviço web em execução.

   ```shell
   $ curl http://localhost:8080/albums/2
   ```

   <!-- fala: Use curl com o endereço HTTP de localhost, porta oito mil e oitenta, seguido de barra albums, barra dois. -->

   O comando deve exibir o JSON do álbum cujo ID você informou. Se o álbum não for encontrado, você vai receber um JSON com uma mensagem de erro.

   ```json
   {
           "id": "2",
           "title": "Jeru",
           "artist": "Gerry Mulligan",
           "price": 17.99
   }
   ```

   <!-- fala: O objeto JSON traz o ID dois, o título Jeru, o artista Gerry Mulligan e o preço dezessete vírgula noventa e nove. -->

<a name="conclusion"></a>
## Conclusão

Parabéns! Você acaba de usar Go e Gin para escrever um serviço web RESTful simples.

Veja algumas sugestões para continuar.

- Se está começando em Go, você vai encontrar boas práticas úteis em [Effective Go](https://go.dev/doc/effective_go) e [Como escrever código Go](https://go.dev/doc/code).
- O [Tour de Go](https://go.dev/tour/) é uma ótima introdução passo a passo aos fundamentos da linguagem.
- Para saber mais sobre o Gin, consulte a [documentação do pacote do framework Gin](https://pkg.go.dev/github.com/gin-gonic/gin) ou os [guias do framework Gin](https://gin-gonic.com/en/docs/).

<a name="completed_code"></a>
## Código completo

Esta seção contém o código da aplicação que você construiu neste tutorial.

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

<!-- fala: O programa completo começa com package main e os imports de net barra H T T P e Gin. A struct album define os campos identificador, título, artista e preço, com tags para que os nomes saiam em minúsculas no JSON. O slice inicial guarda Blue Train, Jeru e Sarah Vaughan and Clifford Brown. A função main cria o roteador, registra as duas rotas GET e a rota POST e inicia o servidor em localhost, porta oito mil e oitenta. Na consulta da lista, get Albums devolve o slice inteiro em JSON com status duzentos. No cadastro, post Albums lê o corpo da requisição com Bind JSON e interrompe se houver erro. Em caso de sucesso, acrescenta o álbum ao slice e devolve o novo objeto com status duzentos e um. Na consulta de um único álbum, get Album by ID lê o ID do caminho, procura o primeiro registro correspondente e devolve seus dados com status duzentos. Se não houver correspondência, a resposta tem status quatrocentos e quatro e uma mensagem de álbum não encontrado. -->
