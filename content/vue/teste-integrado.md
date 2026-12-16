O navegador depende de identificadores estáveis, títulos em texto e durações em minutos. Se o servidor passar a chamar o campo de duração de “tempo”, a compilação do Vue ainda poderá funcionar. Um teste de contrato detecta essa mudança antes da publicação.

## Teste o endpoint sem abrir uma porta

Crie `tests/feature/aulas_test.go` dentro do projeto Laravel Go. Como a rota lê valores fixos, este teste usa o cliente do framework diretamente e dispensa a opção de recriar o banco.

```go
package feature_test

import (
    "testing"

    "app/bootstrap"
    "github.com/laravel/go-framework/laraveltest"
)

func TestCatalogoDeAulas(t *testing.T) {
    cliente := laraveltest.New(t, bootstrap.Options())
    cliente.GetJSON("/api/aulas").
        AssertOK().
        AssertJSONCount("", 3).
        AssertJSONPath("0.id", "html").
        AssertJSONPath("0.titulo", "HTML e estrutura").
        AssertJSONPath("0.minutos", 15)
}
```

Rode os comandos a partir da pasta que contém `go.mod` na aplicação.

```shell
gofmt -w tests/feature/aulas_test.go
go test ./tests/feature -run '^TestCatalogoDeAulas$' -v
```

O caminho vazio identifica o array da raiz. O índice zero acessa a primeira aula. A ordem é relevante neste catálogo fixo porque representa uma sequência de estudo. Em um catálogo editável, prepare dados específicos para o teste e deixe explícito qual ordenação a API promete.

## Confira o comportamento no navegador

Troque temporariamente a anotação JSON de minutos para `tempo` no servidor. Execute o teste e identifique o caminho que falhou. Reinicie a aplicação alterada, abra o projeto Vue e confirme se o erro de formato aparece. Restaure o campo, rode o teste e reinicie o servidor.

### Experimente e confira

Verifique também a última aula. Antes do fim da cadeia, acrescente `AssertJSONPath("2.id", "js")`, com um ponto no fim da linha anterior. O teste deve voltar a passar e agora protege duas posições do catálogo.
