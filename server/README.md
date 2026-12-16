# Servidor didático do Caderno

Este exemplo usa [Laravel Go v0.4.0](https://github.com/laravel/go-framework/releases/tag/v0.4.0) com Go 1.27 e entrega a interface compilada pelo Vite. Ele funciona sem PostgreSQL, sem arquivo `.env` e sem chaves gravadas no disco. A chave interna é gerada na inicialização e dura apenas enquanto o processo está aberto.

## Como executar

Na raiz do repositório, use Node.js 24 LTS com npm e Go 1.27 ou superior.

```sh
npm ci
npm run build
cd server
go test ./...
go run .
```

Abra [a tela inicial](http://127.0.0.1:8000/) e [o exemplo do livro 42](http://127.0.0.1:8000/api/livros/42). Para encerrar, pressione Ctrl+C. Mudanças no conteúdo ou no Vue exigem um novo `npm run build` na raiz.

Para estudar em outro aparelho na mesma rede de confiança, você pode iniciar o servidor com `go run . -addr 0.0.0.0:8000` e abrir no celular o IP local do computador na porta 8000. Qualquer pessoa com acesso à porta poderá consultar o conteúdo. O navegador pode exigir HTTPS para recursos como a instalação do aplicativo e o funcionamento offline. Para usar outra pasta de arquivos compilados, informe `-dist /caminho/para/dist`.

## Como o exemplo funciona

1. `newApp` registra `/livros/{livro}` no grupo `API`. O framework adiciona o prefixo `/api`. A função `showBook` é o **handler**, o trecho chamado quando o método e o endereço correspondem à rota.
2. O handler lê o identificador com `PathInt`. O livro 42 está no código para facilitar o teste sem configurar dados externos. Um identificador ausente no catálogo devolve HTTP 404.
3. O grupo `Bare` usa uma rota de último recurso, chamada **fallback**, para servir os arquivos de `../dist`. O caminho inicial abre `index.html`. A navegação da interface usa o fragmento após `#`, que fica no navegador. Um arquivo inexistente recebe HTTP 404.
4. `http.ServeContent` aceita `Range`. Assim, o navegador consegue solicitar apenas uma parte de um áudio que exista na pasta publicada. A API de livros permanece separada dos arquivos.

Confira a resposta de sucesso com `curl http://127.0.0.1:8000/api/livros/42`.

```json
{"id":42,"titulo":"O jardim das ideias"}
```

## Como importar os pacotes do framework

Os exemplos usam o caminho do módulo publicado, `go.laravel.com`. Ao criar uma rota, confira os imports em [routes/web.go do projeto inicial](https://github.com/laravel/go/blob/0.x/routes/web.go).

```go
import (
    "go.laravel.com/config"
    "go.laravel.com/routing"
    "go.laravel.com/web"
)
```

A função `Web` recebe o roteador e a configuração. O handler lê um `*web.Request` e devolve um `*web.Response`. Dentro do diretório `server`, execute `go doc go.laravel.com/web.Text` para ver a assinatura instalada. O framework está em desenvolvimento e outras versões podem ter diferenças de API.

O servidor foi preparado para estudo local e não implementa autenticação ou sincronização entre dispositivos. Para levar a aplicação a um servidor público, consulte o [guia de implantação](https://laravel.com/go/docs/deployment).
