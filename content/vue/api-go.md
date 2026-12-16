O catálogo precisa de um endereço estável para o Vue consultar. Vamos expor uma rota de leitura no Laravel Go. O servidor entrega os dados e o navegador organiza a busca e a apresentação.

## Prepare o backend

Use a [instalação do Laravel Go](../laravel/installation.md) para preparar Go 1.27 ou posterior, Git, Node.js e a Laravel CLI. Se você já está no projeto de estudo, aproveite a aplicação existente. Caso contrário, crie o laboratório em uma pasta separada de `estante-vue`.

```shell
laravel new laboratorio-go --go
cd laboratorio-go
go list -m go.laravel.com
```

O exemplo foi conferido com `go.laravel.com v0.4.0`. O módulo `app` representa o seu projeto. Os imports de `go.laravel.com` são do framework.

Mantenha o arquivo `.env` local. A configuração padrão inclui PostgreSQL. Para as partes da aplicação que usam o banco, configure uma base de estudo e siga as instruções de migração da trilha de Laravel Go. A rota a seguir lê dados fixos em memória.

## Registre a rota

Abra `routes/api.go`. Dentro da função `API`, acrescente a linha abaixo ao lado da rota de versão. O prefixo padrão `/api` é aplicado pelo framework.

```go
route.Get("/aulas", listarAulas)
```

No mesmo arquivo, depois do fechamento da função, adicione a estrutura e o handler. O esqueleto já importa o pacote `go.laravel.com/web`.

```go
type Aula struct {
    ID      string `json:"id"`
    Titulo  string `json:"titulo"`
    Minutos int    `json:"minutos"`
}

func listarAulas(_ *web.Request) *web.Response {
    return web.JSON([]Aula{
        {ID: "html", Titulo: "HTML e estrutura", Minutos: 15},
        {ID: "css", Titulo: "CSS e leitura", Minutos: 20},
        {ID: "js", Titulo: "JavaScript e eventos", Minutos: 25},
    })
}
```

Os campos com inicial maiúscula são exportados. As anotações entre crases determinam os nomes em JSON. O parâmetro da requisição é necessário para a assinatura, embora o handler não use esses dados.

## Confira pelo navegador

```shell
gofmt -w routes/api.go
go run . route:list
go run . serve --host 127.0.0.1 --port 8000
```

Abra `http://127.0.0.1:8000/api/aulas`. Você deve ver três objetos dentro de um array. Mantenha o servidor ativo enquanto realiza a próxima aula.

### Experimente e confira

Adicione uma aula de Vue com identificador “vue” e 30 minutos. Insira `{ID: "vue", Titulo: "Componentes", Minutos: 30},` na lista. Pare e inicie o processo novamente para recompilar. Confira se agora há quatro objetos e depois volte à lista de três para acompanhar os testes.
