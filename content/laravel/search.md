<a name="introduction"></a>
## De uma palavra ao model encontrado

Um blog permite procurar termos no título e no corpo dos artigos, mas só pode mostrar material publicado. Com o pacote `go.laravel.com/search`, a struct descreve os campos que participam da busca. Observe quais campos do post foram marcados no exemplo.

```go
// models/post.go
package models

import "time"

type Post struct {
	ID        int64     `json:"id"`
	UserID    int64     `json:"user_id" search:"filterable"`
	Title     string    `json:"title" search:"text,weight=3"`
	Body      string    `json:"body" search:"fulltext"`
	Category  string    `json:"category" search:"filterable"`
	Published bool      `json:"published" search:"filterable"`
	CreatedAt time.Time `json:"created_at" search:"filterable,sortable"`
	UpdatedAt time.Time `json:"updated_at"`
}
```

A chamada `search.Query` recebe os termos digitados pelo leitor. O handler pode acrescentar condições e devolver models, de modo semelhante a uma consulta comum.

```go
posts, err := search.Query[models.Post](terms).
	WhereEq("published", true).
	Limit(15).
	Get(r)
```

A opção inicial `database` pesquisa na própria tabela. Ela usa comparações com `LIKE` e pode aproveitar índices de texto completo no PostgreSQL, MySQL e MariaDB. Não há uma cópia separada para manter nesse primeiro cenário.

Se o catálogo crescer ou os leitores precisarem de tolerância a erros de digitação, considere Meilisearch, Typesense ou Turbopuffer. Esses serviços mantêm índices próprios. A declaração dos campos e a forma geral das consultas permanecem, mas os resultados e operações suportadas dependem do mecanismo.

<a name="configuration"></a>
## Registrar os models e configurar a busca

No arquivo `bootstrap/app.go`, preencha `Searchable` com o valor zero de cada tipo pesquisável.

```go
// bootstrap/app.go
Searchable: []any{models.Post{}},
```

Durante a inicialização, o framework verifica as tags de busca. Um tipo sem tags ou uma opção desconhecida produz erro. Comece com os valores padrão e ajuste a escolha do mecanismo, a fila e o isolamento dos índices de acordo com o ambiente.

| Variável | Padrão | Função |
| --- | --- | --- |
| `SEARCH_ENGINE` | `database` | Seleciona a implementação. As opções são `database`, `meilisearch`, `typesense`, `turbopuffer` e `discard`. |
| `SEARCH_QUEUE` | `false` | Quando ativada, envia as sincronizações do índice para um job da fila. |
| `SEARCH_PREFIX` | Sem prefixo | Acrescenta um prefixo como `staging_` aos índices e às chaves de trava para separar ambientes que compartilham serviço ou cache. |

Ao usar o mesmo serviço em dois ambientes, escolha prefixos distintos antes de fazer a primeira importação.

<a name="search-engines"></a>
### Escolher um mecanismo

`database` atende a buscas em PostgreSQL, MySQL, MariaDB e SQLite sem instalar outro serviço. Para um ambiente que precisa impedir a consulta e a indexação, há `SEARCH_ENGINE=discard`. Essa implementação não registra documentos nem devolve resultados e também não chama o gerador de embeddings. A escolha afeta a busca, sem impedir escritas comuns na base.

Para um serviço dedicado, defina `SEARCH_ENGINE` e as credenciais correspondentes no ambiente do backend.

<a name="meilisearch"></a>
#### Meilisearch

O [Meilisearch](https://www.meilisearch.com) pode rodar em infraestrutura própria ou na nuvem do fornecedor. Informe a URL do servidor e a credencial de acesso do backend.

```ini
SEARCH_ENGINE=meilisearch
MEILISEARCH_HOST=http://127.0.0.1:7700
MEILISEARCH_KEY=masterKey
```

O host padrão é `http://localhost:7700`. Um servidor isolado de desenvolvimento iniciado sem chave principal permite omitir `MEILISEARCH_KEY`. Em ambientes compartilhados, mantenha as chaves protegidas e separe os índices.

<a name="typesense"></a>
#### Typesense

O [Typesense](https://typesense.org) também admite instalação própria ou ambiente gerenciado. Confira host, porta, protocolo e chave de API antes de importar uma coleção.

```ini
SEARCH_ENGINE=typesense
TYPESENSE_HOST=127.0.0.1
TYPESENSE_PORT=8108
TYPESENSE_PROTOCOL=http
TYPESENSE_API_KEY=xyz
```

O padrão local usa `localhost`, porta `8108` e protocolo `http`. No serviço hospedado, aplique o endereço e o protocolo informados pelo fornecedor.

<a name="turbopuffer"></a>
#### Turbopuffer

O [Turbopuffer](https://turbopuffer.com) é um serviço hospedado que organiza documentos em namespaces sobre armazenamento de objetos. Configure a chave e confira a região associada à conta. A região padrão nessa versão é `gcp-us-central1`.

```ini
SEARCH_ENGINE=turbopuffer
TURBOPUFFER_API_KEY=tpuf_your_key
TURBOPUFFER_REGION=gcp-us-central1
```

<a name="creating-indexes"></a>
### Criar e atualizar índices

As tags descrevem quais campos aceitam texto, filtro e ordenação. Crie os índices ausentes e envie essas configurações ao serviço.

```shell
laravel search:index
```

No Meilisearch, faça isso antes de filtrar, ordenar ou configurar embeddings. O framework espera a aplicação das opções. O Typesense cria a coleção na primeira escrita, mas novos campos em uma coleção existente exigem atualizar o esquema. O Turbopuffer cria o namespace e aplica o esquema durante as escritas. O comando permite antecipar a mudança. Os mecanismos `database` e `discard` informam que não há índice externo para criar ou apagar.

É possível repetir a atualização de configuração quando nada mudou ou limitar a operação aos models escolhidos.

```shell
laravel search:index Post
```

Uma busca em um índice inexistente pode retornar uma lista vazia. Antes de concluir que faltam registros, compare o valor de `SEARCH_PREFIX` no processo de importação e no servidor de consultas.

Typesense e Turbopuffer não permitem trocar o tipo de um campo já existente dessa maneira. Uma mudança de tipo pode exigir excluir, recriar e importar o índice com `search:delete-index`, `search:index` e `search:import`. Planeje a indisponibilidade e a recomposição dos dados antes de excluir.

O comando abaixo exclui documentos e configurações do índice. Ele aceita o model ou o nome do índice e aplica o prefixo se necessário. Confirme o ambiente e o alvo antes de usá-lo.

```shell
laravel search:delete-index Post
laravel search:delete-index old_posts
```

Uma segunda exclusão de um índice ausente informa que nada precisava ser feito.

<a name="making-models-searchable"></a>
## Descrever quais campos são pesquisáveis

Acrescente tags `search` aos campos do model e registre o tipo em `Searchable`. Observe como o exemplo separa o texto usado para localizar artigos dos valores empregados para limitar o resultado.

```go
// models/post.go
package models

type Post struct {
	ID        int64  `json:"id"`
	Title     string `json:"title" search:"text"`
	Published bool   `json:"published" search:"filterable"`
}
```

Um campo de cobrança sem relação com a pesquisa deve ficar fora dessa seleção. Confira também o que o model devolve ao ser convertido em JSON, pois a apresentação da resposta é uma decisão separada.

<a name="search-tags"></a>
### Tags de busca

A tag `text` marca texto para pesquisa. Em mecanismos com suporte a pesos, `weight=N` permite dar mais importância ao título do que ao corpo.

```go
// models/post.go
package models

type Post struct {
	ID    int64  `json:"id"`
	Title string `json:"title" search:"text,weight=3"`
	Body  string `json:"body" search:"text"`
}
```

Uma busca pode precisar filtrar pelo autor e ordenar pela publicação. Declare explicitamente essas capacidades. Combine tags por vírgulas, como `search:"text,filterable"` ou `search:"filterable,sortable"`.

| Tag | Uso |
| --- | --- |
| `text` | Inclui o campo no conjunto de textos pesquisáveis. |
| `weight=N` | Dá maior peso à correspondência nesse campo quando o mecanismo suporta pesos. |
| `filterable` | Permite usar a propriedade como filtro. |
| `sortable` | Permite ordenar o resultado pelo campo. |

Use campos string para as tags de texto e declare ao menos um por model. Filtros e ordenação aceitam strings, números, booleanos, `time.Time` e tipos que se representam em texto, como `uuid.UUID`. A chave primária entra automaticamente no índice, com as restrições do mecanismo. Não a marque como campo de busca textual. Quando o usuário fornece um ID, considere uma consulta por chave no handler.

<a name="engine-specific-behavior"></a>
### Diferenças de correspondência entre mecanismos

Prepare um pequeno conjunto de testes com palavras inteiras, prefixos, trechos do meio de uma palavra e uma grafia incorreta. Execute a mesma consulta em cada mecanismo candidato. O contrato de chamada é comum, mas a forma de localizar e classificar um documento muda.

<a name="database-engine"></a>
#### Busca na tabela do banco

Com `database`, a tag `text` procura uma sequência sem distinguir maiúsculas e minúsculas, por meio de um padrão como `%termo%`. O peso é ignorado. `prefix` procura `termo%` e pode aproveitar um índice comum quando o banco permite. É útil para um slug ou início de endereço. `fulltext` usa palavras e relevância, algo mais apropriado para textos extensos.

```go
// models/user.go
package models

type User struct {
	ID    int64  `json:"id"`
	Name  string `json:"name" search:"text"`
	Email string `json:"email" search:"prefix"`
	Bio   string `json:"bio" search:"fulltext"`
}
```

Nos serviços dedicados, `prefix` e `fulltext` são tratados como `text`, já que a implementação controla a análise dos termos. No PostgreSQL, MySQL e MariaDB, crie o índice de texto completo em uma migração com `table.FullText`.

```go
table.Text("body")
table.FullText("body")
```

<a name="meilisearch-and-typesense"></a>
#### Meilisearch e Typesense

Esses serviços trabalham com palavras e seus prefixos e toleram certos erros de digitação. Para um título como “Manual de jardinagem”, o prefixo “jard” é um teste melhor que um fragmento interno como “inag”.

O Typesense armazena a chave primária como texto. Não ordene pela chave nem use comparações de intervalo com ela. Nessa coluna, as operações disponíveis são `WhereEq`, `WhereNe`, `WhereIn` e `WhereNotIn`.

<a name="turbopuffer-engine"></a>
#### Turbopuffer e a ordem dos resultados

O Turbopuffer considera palavras inteiras e admite o último termo como prefixo. Com termos de busca presentes, `OrderBy`, `Latest` e `Oldest` entram em conflito com o mecanismo e produzem erro. Para uma listagem sem termo, é possível escolher a ordenação.

<a name="naming-the-index"></a>
### Dar nome ao índice

Normalmente o nome deriva da tabela com `SEARCH_PREFIX` na frente. No mecanismo `database`, a própria tabela é consultada. Quando dois tipos usam a mesma tabela e precisam de índices dedicados diferentes, implemente `SearchIndex` para definir outro nome.

```go
func (Post) SearchIndex() string {
	return "articles"
}
```

Depois de renomear, importe o novo destino e verifique a busca antes de planejar a remoção do índice antigo.

<a name="choosing-which-rows-are-searchable"></a>
### Restringir quais registros entram

O padrão considera as linhas da tabela. Para publicar apenas artigos disponíveis ao público, defina `SearchIndexed`. Ele recebe uma consulta de model e devolve a consulta restringida. O resultado vira ponto de partida para busca, sincronização e importação.

```go
func (Post) SearchIndexed(q *model.Builder[Post]) *model.Builder[Post] {
	return q.WhereEq("published", true)
}
```

Você pode aplicar condições comuns e carregar relações com `With`. Uma regra de publicação compartilhada evita depender de cada handler lembrar o filtro. Restrições que variam conforme a equipe do leitor continuam precisando do contexto e dos filtros apropriados em cada busca.

<a name="searching"></a>
## Executar uma busca

Passe o tipo e os termos a `search.Query`. A consulta é executada por uma operação terminal. O exemplo lê `q` de `r.Query` e devolve os posts em JSON, na ordem de relevância padrão.

```go
// handlers/posts/index.go
package posts

import (
	"go.laravel.com/search"
	"go.laravel.com/web"

	"app/models"
)

type PostSearch struct {
	Q string `json:"q"`
}

func Index(r *web.Request) *web.Response {
	params, err := r.Query[PostSearch]()
	if err != nil {
		return web.Fail(err)
	}

	posts, err := search.Query[models.Post](params.Q).Get(r)
	if err != nil {
		return web.Fail(err)
	}

	return web.JSON(posts)
}
```

`Get` traz os models. `First` escolhe o primeiro resultado. `Limit` restringe a quantidade. Use `Keys` quando precisar apenas dos identificadores, evitando carregar cada objeto.

```go
post, err := search.Query[models.Post]("carbonara").First(r)

posts, err := search.Query[models.Post]("carbonara").Limit(5).Get(r)

ids, err := search.Query[models.Post]("carbonara").Keys(r)
```

Se não houver correspondência, `First` retorna `*db.NotFoundError`, que produz uma resposta 404 no fluxo padrão. Para coleções, escolha entre a paginação completa e a simples.

<a name="filtering-and-ordering"></a>
### Filtros e ordenação

Para comparar um campo a um valor, escolha `WhereEq`, `WhereNe`, `WhereLt`, `WhereLe`, `WhereGt` ou `WhereGe`. Para comparar com um conjunto, use `WhereIn` ou `WhereNotIn`.

```go
posts, err := search.Query[models.Post](terms).
	WhereEq("published", true).
	WhereNe("user_id", user.ID).
	WhereGe("created_at", time.Now().AddDate(0, 0, -30)).
	Limit(20).
	Get(r)
```

A relevância é o critério inicial. `OrderBy` e `OrderByDesc` escolhem outra coluna. `Latest()` e `Oldest()` usam `created_at`, salvo quando recebem uma coluna como `published_at`. Marque o campo com `sortable`.

```go
posts, err := search.Query[models.Post](terms).
	WhereEq("published", true).
	Latest().
	Get(r)
```

Em uma aplicação com equipes, marque a chave estrangeira como `filterable`. Obtenha a equipe autorizada pelo contexto da sessão e aplique a restrição em todas as consultas.

```go
type Document struct {
	ID     int64  `json:"id"`
	TeamID int64  `json:"team_id" search:"filterable"`
	Title  string `json:"title" search:"text"`
}

documents, err := search.Query[models.Document](terms).
	WhereEq("team_id", team.ID).
	Paginate(r, r.Page(15))
```

Para um filtro facultativo de categoria, use `WhereEqIf`. A condição inicial indica se o filtro deve entrar. Isso preserva a possibilidade de pesquisar por zero ou falso quando esses são valores legítimos.

```go
type PostSearch struct {
	Q        string `json:"q"`
	Category string `json:"category"`
}

params, err := r.Query[PostSearch]()
if err != nil {
	return web.Fail(err)
}

posts, err := search.Query[models.Post](params.Q).
	WhereEq("published", true).
	WhereEqIf(params.Category != "", "category", params.Category).
	Paginate(r, r.Page(15))
```

Se uma condição muda vários critérios, reúna as operações em `When`. Por exemplo, a opção “Meus artigos” pode restringir pelo autor autenticado e ordenar pelas publicações mais recentes.

```go
posts, err := search.Query[models.Post](terms).
	WhereEq("published", true).
	When(onlyMine, func(q *search.Builder[models.Post]) *search.Builder[models.Post] {
		return q.WhereEq("user_id", user.ID).Latest()
	}).
	Get(r)
```

Converta strings da URL para os tipos do model antes de filtrar. IDs podem exigir inteiros, indicadores recebem booleanos e datas usam `time.Time`. O framework transforma datas em segundos Unix para o índice.

Duas chamadas de `Where` exigem que todas as condições sejam atendidas. Para aceitar uma de várias categorias, use um conjunto.

```go
posts, err := search.Query[models.Post](terms).
	WhereEq("published", true).
	WhereIn("category", []string{"go", "rust"}).
	Get(r)
```

Fora a chave primária, consulte apenas campos marcados para a operação desejada e considere as limitações específicas do mecanismo.

<a name="loading-relationships"></a>
### Carregar relacionamentos

Os resultados são models comuns. Se a página também apresenta o autor de cada artigo, peça a relação com `With` para evitar uma consulta adicional por linha.

```go
posts, err := search.Query[models.Post](terms).
	With("user").
	Paginate(r, r.Page(15))
```

Coloque `With` em `SearchIndexed` quando a relação for necessária em toda busca daquele model. Examine o custo antes de tornar esse carregamento global.

<a name="pagination"></a>
### Paginar mantendo a pesquisa

`Paginate` e `SimplePaginate` produzem os mesmos tipos dos [paginadores da aplicação](https://laravel.com/go/docs/pagination). Os links conservam a query string. Uma consulta com `q` e `sort` mantém esses valores ao ir para a segunda página.

```go
posts, err := search.Query[models.Post](terms).
	WhereEq("published", true).
	Paginate(r, r.Page(15))
```

`Paginate` calcula o total para apresentar a quantidade de páginas. Se bastam os atalhos de avançar e voltar, `SimplePaginate` evita essa contagem. Ao trocar o termo, volte à primeira página para não procurar em uma página inexistente do novo resultado.

<a name="engine-options"></a>
### Parâmetros nativos e resposta bruta

Um recurso específico do fornecedor pode exigir parâmetros fora da API comum. `Options` acrescenta opções à requisição e `Raw` devolve a resposta integral em `map[string]any`. O exemplo usa facetas do Meilisearch para contar os resultados por autor. Em `database`, ambas as operações produzem erro porque não há chamada externa.

```go
results, err := search.Query[models.Post](terms).
	Options(map[string]any{"facets": []string{"user_id"}}).
	Raw(r)
if err != nil {
	return web.Fail(err)
}

return web.JSON(results["facetDistribution"])
```

Uma opção com o mesmo nome substitui o valor gerado. Por exemplo, `per_page` pode mudar a quantidade pedida por `Limit` e `Paginate`. O risco mais importante é substituir `filter` do Meilisearch ou `filter_by` do Typesense e eliminar uma restrição de equipe.

Para representar um OU entre campos diferentes, monte a condição nativa com todas as restrições obrigatórias. O exemplo conserva `team_id` e depois permite conteúdo compartilhado ou pertencente ao usuário. Marque `team_id`, `shared` e `owner_id` como filtráveis.

```go
filter := fmt.Sprintf(
	"team_id = %d AND (shared = true OR owner_id = %d)",
	team.ID,
	user.ID,
)

documents, err := search.Query[models.Document](terms).
	Options(map[string]any{"filter": filter}).
	Get(r)
```

Teste com dois usuários de equipes distintas e confira que um registro da outra equipe continua ausente em ambas as alternativas.

<a name="semantic-search"></a>
## Pesquisar por significado

Quem procura “como cozinhar massa” talvez queira um artigo intitulado “Minha receita de carbonara”. Uma busca puramente lexical pode perder o resultado. Um modelo de embeddings transforma cada texto em uma sequência de números, o vetor. A busca semântica compara o vetor da consulta aos documentos armazenados e classifica a proximidade.

Escolha exemplos reais do catálogo para avaliar relevância. Uma busca por código exato e uma pergunta escrita em linguagem natural podem pedir estratégias diferentes.

<a name="embedding-your-models"></a>
### Gerar embeddings dos models

Informe em `SearchEmbeddingDimensions` o tamanho dos vetores que a implementação efetivamente devolve. No exemplo do guia, o gerador trabalha com 1.536 dimensões.

```go
// models/post.go
func (Post) SearchEmbeddingDimensions() int {
	return 1536
}
```

Em Meilisearch, Typesense e Turbopuffer, os vetores ficam ao lado dos documentos no índice externo. A tabela da aplicação dispensa uma coluna adicional. Atualize o índice no Meilisearch e no Typesense com `search:index` e importe as linhas existentes com `search:import`.

Com `database`, a busca vetorial da versão abordada usa uma coluna `embedding` na tabela do model. As opções documentadas são PostgreSQL com pgvector e MariaDB a partir de 11.7.

<a name="storing-embeddings-in-your-database"></a>
#### Guardar vetores no banco

Crie uma coluna vetorial que aceite nulo e tenha o mesmo número de dimensões do gerador. A struct do model não precisa declarar esse campo. No PostgreSQL, prepare a extensão com `schema.EnsureVectorExtension` antes da criação.

```go
// database/migrations/2026_11_21_090000_add_embedding_to_posts_table.go
func addEmbeddingToPostsTable(ctx context.Context) error {
	if err := schema.EnsureVectorExtension(ctx); err != nil {
		return err
	}

	return schema.Alter(ctx, "posts", func(table *schema.Blueprint) {
		table.Vector("embedding", 1536).Nullable()
	})
}
```

Para uma tabela PostgreSQL grande, avalie um índice vetorial HNSW. Encadeie `Index()` ou use `table.VectorIndex("embedding")`.

```go
table.Vector("embedding", 1536).Nullable().Index()
```

Confira os [recursos do schema builder](https://laravel.com/go/docs/schema#vector-columns) e compare a latência com um volume representativo antes de decidir.

<a name="registering-an-embedder"></a>
#### Registrar o gerador de vetores

Quando a aplicação controla a geração, implemente `search.Embedder`. Cada texto recebido corresponde a um `db.Vector` devolvido na mesma posição. Se o fornecedor processar itens em paralelo, preserve essa ordem ao reunir o resultado.

```go
// services/embedder.go
package services

import (
	"context"

	"go.laravel.com/db"
)

type Embedder struct{}

func (Embedder) Embed(ctx context.Context, texts []string) ([]db.Vector, error) {
	// Generate embeddings with OpenAI or another provider...
	return nil, nil
}
```

Registre a implementação em `SearchEmbedder` no arquivo `bootstrap/app.go`.

```go
// bootstrap/app.go
return laravel.Options{
	SearchEmbedder: services.Embedder{},
	// ...
}
```

A sincronização envia até cem linhas por chamada ao gerador. Em `database`, o framework também calcula os vetores após a criação de um model ou a atualização dos campos relevantes. A gravação da coluna vetorial evita iniciar outra sincronização. Para registros anteriores à configuração, execute `search:import`.

<a name="customizing-the-embedded-text"></a>
#### Escolher o texto enviado ao gerador

O conteúdo padrão reúne, com linhas em branco, os campos de texto não vazios marcados com `text`, `prefix` ou `fulltext`. Campos sem tag ficam de fora dessa composição. Se os artigos ultrapassam a capacidade do modelo, implemente `SearchEmbeddingInput` para selecionar, por exemplo, apenas o título.

```go
func (p Post) SearchEmbeddingInput() string {
	return p.Title
}
```

Ao personalizar a entrada, revise quais dados podem ser enviados ao fornecedor. Como o Laravel não consegue deduzir cada coluna lida pelo método, qualquer atualização passa a provocar sincronização, salvo se você também definir `SearchNeedsReindex`. Uma entrada em branco elimina o vetor armazenado e dispensa a chamada ao gerador.

<a name="searching-by-meaning"></a>
### Consultar por proximidade semântica

`Semantic` transforma a consulta em vetor durante a execução e classifica pelo grau de proximidade. Não exige coincidência literal entre as palavras do leitor e o texto.

```go
posts, err := search.Query[models.Post]("pasta recipes").
	Semantic().
	Limit(10).
	Get(r)
```

Na similaridade de cosseno, vetores alinhados chegam a 1 e valores próximos de zero indicam pouca relação direcional. O mecanismo `database` aplica o limite padrão de 0,4. Os serviços externos listados não impõem esse corte automaticamente. `MinSimilarity` ajusta a exigência onde houver suporte. No Turbopuffer, o método produz erro.

```go
posts, err := search.Query[models.Post](q).
	Semantic().
	MinSimilarity(0.5).
	Paginate(r, r.Page(15))
```

No Meilisearch, o limite usa a pontuação de ranking do serviço. Um resultado pouco relacionado pode receber algo próximo de 0,5. Avalie consultas conhecidas e calibre o corte para o modelo e a coleção usados.

Filtros, `With`, `Limit` e operações terminais continuam disponíveis. A proximidade determina a ordem e conflita com `OrderBy`, `OrderByDesc`, `Latest` e `Oldest`. As buscas semântica e híbrida exigem termos. Quando o campo estiver vazio, volte à listagem textual.

<a name="hybrid-search"></a>
### Combinar palavras e significado

Uma busca semântica pode perder um código de produto que corresponde exatamente. Uma busca textual pode ignorar um sinônimo. `Hybrid` combina os dois rankings para favorecer resultados fortes nas duas dimensões.

```go
posts, err := search.Query[models.Post](q).
	Hybrid().
	Paginate(r, r.Page(15))
```

Os pesos começam em um para texto e um para significado. `Weights` recebe primeiro o peso textual e depois o semântico. Com um e dois, o aspecto semântico passa a influenciar o dobro na combinação relativa.

```go
posts, err := search.Query[models.Post](q).
	Hybrid().
	Weights(1, 2).
	Paginate(r, r.Page(15))
```

`MinSimilarity` age sobre a parte semântica. Um resultado ainda pode se destacar pela correspondência textual. A forma de combinar as pontuações varia por mecanismo. Compare a primeira página com consultas representativas antes de trocar de serviço.

<a name="letting-the-engine-embed"></a>
### Delegar a geração ao mecanismo

Meilisearch, Typesense e Turbopuffer também podem calcular os vetores dos documentos e das consultas. Nesse modelo, mantenha as tags habituais e dispense `SearchEmbeddingDimensions` e o registro de `SearchEmbedder` na aplicação.

```go
// models/post.go
package models

type Post struct {
	ID    int64  `json:"id"`
	Title string `json:"title" search:"text,weight=3"`
	Body  string `json:"body" search:"text"`
}
```

A configuração do fornecedor define o modelo de embeddings. A interface de busca continua usando `Semantic()` e `Hybrid()`. Verifique quais textos serão processados externamente e como o serviço contabiliza esse trabalho antes da importação inicial.

<a name="typesense-embeddings"></a>
#### Embeddings no Typesense

Em `TYPESENSE_EMBEDDING_MODEL`, escolha um modelo disponível na instalação, como `ts/all-MiniLM-L12-v2`.

```ini
TYPESENSE_EMBEDDING_MODEL=ts/all-MiniLM-L12-v2
```

Execute `laravel search:index`. A coleção passa a incluir um campo `embedding` calculado pelo Typesense a partir dos campos de texto. Confira a configuração da coleção antes de testar a primeira consulta semântica.

<a name="turbopuffer-embeddings"></a>
#### Embeddings no Turbopuffer

Escolha em `TURBOPUFFER_EMBEDDING_MODEL` um [modelo disponível na região](https://turbopuffer.com/docs/embedding). O Laravel reúne os campos textuais separados por linhas em branco no atributo `embedding_input`.

```ini
TURBOPUFFER_EMBEDDING_MODEL=openai/text-embedding-3-small
```

O serviço contabiliza tokens processados. Para os registros antigos, faça uma importação planejada em vez de repetir tudo a cada publicação. Se o namespace já continha documentos antes da opção ser configurada, programe a reconstrução com `search:delete-index`, `search:index` e `search:import`. Confirme o prefixo e a fonte de recuperação antes de excluir qualquer índice.

<a name="meilisearch-embeddings"></a>
#### Embeddings no Meilisearch

`MEILISEARCH_EMBEDDING_SOURCE` seleciona a origem. Com `huggingFace` o serviço usa um modelo executado por ele próprio. Defina o nome em `MEILISEARCH_EMBEDDING_MODEL`.

```ini
MEILISEARCH_EMBEDDING_SOURCE=huggingFace
MEILISEARCH_EMBEDDING_MODEL=BAAI/bge-small-en-v1.5
```

Ao escolher `openAi`, configure também `MEILISEARCH_EMBEDDING_API_KEY` no ambiente do servidor.

```ini
MEILISEARCH_EMBEDDING_SOURCE=openAi
MEILISEARCH_EMBEDDING_MODEL=text-embedding-3-small
MEILISEARCH_EMBEDDING_API_KEY=sk-your-key
```

Execute `laravel search:index` mesmo com o índice vazio. As opções do gerador são guardadas por índice. Na configuração descrita pelo guia, a entrada é limitada aos primeiros quatrocentos bytes dos textos marcados, unidos por linhas em branco. Considere a ordem dos campos, especialmente em textos com caracteres acentuados.

Repita a atualização do índice depois de trocar modelo, origem ou campos textuais, inclusive ao remover a origem. Se você administra um gerador próprio com uma configuração como `documentTemplate`, indique seu nome em `MEILISEARCH_EMBEDDER`. Nesse caso, o comando preserva a configuração personalizada.

```ini
MEILISEARCH_EMBEDDER=posts
```

<a name="keeping-the-index-in-sync"></a>
## Manter o índice coerente com a tabela

Depois de `model.Create`, `model.Update`, `model.Save` ou `model.Delete`, a sincronização ocorre após a confirmação da transação. Um rollback cancela essa etapa. Typesense e Turbopuffer refletem a gravação ao concluir a sincronização. O Meilisearch aplica o trabalho em segundo plano e pode levar um intervalo adicional para mostrar a alteração.

A sincronização consulta novamente a chave por `SearchIndexed`. Se o registro continuar elegível, os campos marcados seguem para o índice. Se o artigo foi excluído ou deixou de estar publicado, o documento sai da busca.

Com apenas tags, o framework verifica se um campo relevante mudou. Incrementar uma contagem de visualizações sem tag, por exemplo, pode dispensar trabalho. Com `SearchIndexed` ou `SearchEmbeddingInput`, qualquer atualização pode afetar o resultado. Para declarar exatamente quais mudanças importam, use `SearchNeedsReindex`.

```go
func (Post) SearchNeedsReindex(e model.Updated[Post]) bool {
	for _, column := range []string{"title", "body", "published"} {
		if _, ok := e.Changed(column); ok {
			return true
		}
	}

	return false
}
```

Se o serviço de busca falhar depois que o banco confirmou a gravação, a operação de model já bem-sucedida devolve `nil` e o Laravel encaminha a falha de sincronização ao mecanismo de relatório. Repetir a criação poderia duplicar a linha. Após a recuperação, reenvie as linhas afetadas com `search.Sync` ou faça uma importação. Uma chamada explícita de `search.Sync` devolve seus erros ao chamador.

No mecanismo `database`, a consulta comum já usa a tabela atualizada. Os vetores configurados pela aplicação ainda precisam ser sincronizados.

<a name="queueing-syncs"></a>
### Sincronização por fila

O modo padrão executa a sincronização durante a requisição. Para evitar que um serviço lento aumente o tempo de resposta, envie esse trabalho à fila e mantenha o worker ativo.

```ini
SEARCH_QUEUE=true
```

O job leva a chave e consulta a versão mais recente da linha ao executar. Para autosaves sucessivos de uma única linha, a espera padrão é de cinco segundos, com teto de um minuto. Em indisponibilidade, há até dez tentativas com intervalos de um, cinco e trinta segundos. Um job que esgota as tentativas registra a falha com o model e as chaves.

Uma trava por linha no cache impede uma sincronização antiga de sobrescrever uma nova. Se encontra a trava ocupada, o job volta à fila para tentar um segundo depois, consumindo uma tentativa. Use cache compartilhado em ambientes com vários workers, como `database` ou `redis`.

Ajuste `cfg.Search.DebounceFor` e `cfg.Search.MaxWait` na função `Configure` de `laravel.Options` em `bootstrap/app.go`.

```go
// bootstrap/app.go
return laravel.Options{
	Configure: func(cfg *config.Config, env *config.Env) {
		cfg.Search.DebounceFor = 10 * time.Second
		cfg.Search.MaxWait = 2 * time.Minute
	},
	// ...
}
```

<a name="writes-that-skip-model-events"></a>
### Gravações que pulam os eventos de model

Uma operação em lote como `db.Table("posts").Update` ou `Insert` não despacha os eventos usuais do model. Depois da alteração, passe um model, uma slice ou uma consulta de models para `search.Sync`.

```go
_, err := db.Table("posts").
	WhereEq("user_id", user.ID).
	Update(r, db.Values{"published": false})
if err != nil {
	return web.Fail(err)
}

err = search.Sync(r, model.Query[models.Post]().WhereEq("user_id", user.ID))
```

A operação obtém as chaves e consulta a tabela por `SearchIndexed` em lotes de quinhentas linhas. Atualiza ou insere as correspondências e elimina chaves ausentes ou fora da seleção. Com fila ativa, envia um job por lote sem a espera das gravações individuais.

Em uma exclusão em massa, recupere os IDs antes de apagar. Depois da remoção uma consulta nova já não encontra essas linhas. Entregue os models com as chaves guardadas para que a sincronização identifique quais documentos retirar.

```go
posts := model.Query[models.Post]().WhereEq("user_id", user.ID)

ids, err := posts.Pluck[int64](r, "id")
if err != nil {
	return web.Fail(err)
}

if _, err := posts.Delete(r); err != nil {
	return web.Fail(err)
}

deleted := make([]models.Post, len(ids))
for i, id := range ids {
	deleted[i] = models.Post{ID: id}
}

err = search.Sync(r, deleted)
```

<a name="pausing-syncing"></a>
### Pausar a sincronização em um trecho

Um seeder que fará uma importação ao final pode evitar sincronizar linha por linha. Use o contexto derivado de `search.Muted` nas escritas dessa etapa.

```go
muted := search.Muted(ctx)

for _, post := range posts {
	if err := model.Create(muted, &post); err != nil {
		return err
	}
}
```

O contexto original continua funcionando normalmente em operações posteriores. Os demais listeners de eventos recebem as notificações e uma chamada explícita de `search.Sync` ainda pode atuar. `event.Muted` é mais amplo e suspende também os demais listeners. Use-o apenas quando esse for o comportamento desejado.

<a name="importing-and-flushing"></a>
### Importar, reconstruir e esvaziar

Ao tornar um model pesquisável ou mudar as tags, informe `Post` ou `models.Post` a `search:import`. A operação percorre as linhas aceitas por `SearchIndexed` em lotes de quinhentas e atualiza documentos existentes. Com `SEARCH_QUEUE=true`, cada lote vira um job. A opção `--fresh` limpa primeiro o destino e permite remover registros antigos que deixaram de atender ao filtro.

```shell
laravel search:import Post
laravel search:import Post --fresh
```

Para esvaziar os documentos sem iniciar outra importação, existe `search:flush`. Confirme o prefixo do ambiente antes de executar esse comando destrutivo.

```shell
laravel search:flush Post
```

Em um model com `SearchEmbeddingDimensions`, a importação recalcula os vetores de todas as linhas, também na coluna `embedding` do mecanismo `database`. Rode depois de trocar o modelo vetorial ou a composição do texto. O gerador recebe até cem linhas por chamada, o que afeta o tempo e o custo de uma tabela extensa.

<a name="custom-engines"></a>
## Criar um mecanismo próprio

Para usar um fornecedor sem integração pronta, implemente `search.Engine`. O serviço armazena documentos e responde com chaves. O Laravel converte a consulta em `search.Request`, confere filtros e ordenação pelas tags e depois carrega os models das chaves recebidas. O adaptador pode trabalhar sem depender do query builder do banco.

```go
type Engine interface {
	Upsert(
		ctx context.Context,
		index *search.Index,
		documents []search.Document,
	) error
	Delete(ctx context.Context, index *search.Index, keys []any) error
	Search(
		ctx context.Context,
		index *search.Index,
		request search.Request,
	) (search.Hits, error)
	Flush(ctx context.Context, index *search.Index) error
	SyncIndex(ctx context.Context, index *search.Index) error
	DeleteIndex(ctx context.Context, name string) (bool, error)
}
```

`search.Index` descreve os campos declarados. O método `SyncIndex` cria o índice ausente e atualiza sua configuração. `search:index` chama esse método para cada model pesquisável.

Registre o mecanismo pelo nome na opção `Register` de `bootstrap/app.go`. No exemplo, escolha `SEARCH_ENGINE=algolia`.

```go
// bootstrap/app.go
return laravel.Options{
	// ...

	Register: func(app *laravel.Registrar) error {
		app.SearchEngine("algolia", algolia.New())

		return nil
	},
}
```

Um pacote instalado também pode usar `app.SearchEngine` em seu método `Register`. Um registro da aplicação com o mesmo nome prevalece sobre o fornecido pelo pacote.

<a name="testing"></a>
## Testes de busca

Use `database` nos testes comuns para pesquisar diretamente no banco de teste. Projetos novos configuram essa escolha em `tests/tests.go`.

```go
// tests/tests.go
laraveltest.Env(map[string]string{
	// ...
	"SEARCH_ENGINE": "database",
	// ...
}),
```

Crie um artigo público e outro fora do filtro. Verifique tanto o registro encontrado quanto a ausência do que não deveria aparecer.

```go
// tests/feature/search_test.go
package feature_test

import (
	"testing"

	"go.laravel.com/search"

	"app/database/factories"
	"app/models"
	"app/tests"
)

func TestSearchesFindOnlyPublishedPosts(t *testing.T) {
	client := tests.New(t)
	client.Create(factories.Post, func(p *models.Post) {
		p.Title, p.Published = "Carbonara at home", true
	})
	client.Create(factories.Post, func(p *models.Post) {
		p.Title, p.Published = "Draft about carbonara", false
	})

	posts, err := search.Query[models.Post]("carbonara").
		WhereEq("published", true).
		Get(client.Context())
	if err != nil || len(posts) != 1 || posts[0].Title != "Carbonara at home" {
		t.Errorf("found %v, %v, want only the published post", posts, err)
	}
}
```

Quando a maioria dos testes não depende de busca, `discard` evita armazenamento, resultados e geração de vetores. Nos testes específicos, volte a `database` com `laraveltest.Env(map[string]string{"SEARCH_ENGINE": "database"})`. Essa separação evita chamadas involuntárias a fornecedores em testes de outras áreas.

<a name="testing-against-a-dedicated-engine"></a>
#### Testes com um serviço dedicado

Para confirmar detalhes como tolerância a grafia incorreta, use o mecanismo real em testes de integração. Separe os arquivos com uma build tag como `integration` e especifique `SEARCH_ENGINE` no ambiente do teste. Escolha um `SEARCH_PREFIX` exclusivo, como `test_blog_`, para evitar que limpeza ou reconstrução atinja outro ambiente.

```go
//go:build integration

// tests/feature/search_integration_test.go
package feature_test

import (
	"testing"

	"go.laravel.com/laraveltest"
	"go.laravel.com/search"

	"app/database/factories"
	"app/models"
	"app/tests"
)

func TestTypesenseToleratesTypos(t *testing.T) {
	client := tests.New(t, laraveltest.Env(map[string]string{
		"SEARCH_ENGINE": "typesense",
		"SEARCH_PREFIX": "test_blog_",
	}))

	client.Command("search:flush Post").AssertSuccessful()
	client.Command("search:index Post").AssertSuccessful()

	// Defer deletion so it runs before the test context ends...
	defer client.Command("search:delete-index Post")

	client.Create(factories.Post, func(p *models.Post) {
		p.Title = "Carbonara at home"
	})

	posts, err := search.Query[models.Post]("carbonra").Get(client.Context())
	if err != nil || len(posts) != 1 {
		t.Errorf("found %v, %v, want the carbonara post", posts, err)
	}
}
```

Execute os arquivos marcados usando `-tags`. Os testes comuns com `go test ./...` continuam independentes do serviço externo.

```shell
go test -tags integration ./...
```

Inclua no grupo de integração as consultas semânticas que chamam o `SearchEmbedder` para transformar os termos. No MySQL e no MariaDB, uma consulta `fulltext` não enxerga registros inseridos em uma transação ainda sem commit. Como o teste com banco renovado desfaz sua transação, prepare esses registros em um seeder com `laraveltest.SeedOnce` para que os dados estejam confirmados antes da consulta.
