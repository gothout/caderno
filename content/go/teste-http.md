Vamos conferir o serviço da aula anterior sem iniciar um servidor de verdade. A ideia é testar separadamente a lógica de negócio e o contrato HTTP. Use primeiro a versão sem a extensão opcional da média.

## Teste o cálculo isolado

Na pasta `resumo`, crie o arquivo `main_test.go`. Mantenha as importações abaixo e copie também o segundo teste desta aula antes de executar.

```go
package main

import (
    "encoding/json"
    "net/http"
    "net/http/httptest"
    "strings"
    "testing"
)

func TestCalcular(t *testing.T) {
    casos := []struct {
        nome string
        dados []int
        quer Resumo
        falha bool
    }{
        {"vazia", []int{}, Resumo{}, false},
        {"ausente", nil, Resumo{}, true},
        {"limites", []int{1, 1440}, Resumo{Sessoes: 2, Total: 1441}, false},
        {"negativo", []int{-1}, Resumo{}, true},
        {"zero", []int{0}, Resumo{}, true},
        {"excesso", []int{1441}, Resumo{}, true},
    }

    for _, c := range casos {
        t.Run(c.nome, func(t *testing.T) {
            obtido, err := calcular(c.dados)
            if (err != nil) != c.falha || obtido != c.quer {
                t.Fatalf("calcular(%v) = %+v, %v", c.dados, obtido, err)
            }
        })
    }
}
```

O primeiro caso verifica uma diferença discreta. Um slice inicializado e vazio é uma entrada válida. O valor `nil` representa uma lista ausente ou nula neste contrato.

## Exercite a rota completa

Acrescente o trecho ao mesmo arquivo.

```go
func TestResumoHTTP(t *testing.T) {
    handler := rotas()
    casos := []struct {
        nome, metodo, formato, corpo string
        status int
    }{
        {"dia", "POST", "application/json", `{"minutos":[15,25,10]}`, 200},
        {"ausente", "POST", "application/json", `{}`, 422},
        {"invalido", "POST", "application/json", `{"minutos":`, 400},
        {"extra", "POST", "application/json", `{"minutos":[]} {}`, 400},
        {"campo", "POST", "application/json", `{"tempo":12}`, 400},
        {"formato", "POST", "text/plain", `{}`, 415},
        {"metodo", "GET", "", "", 405},
        {"tamanho", "POST", "application/json", strings.Repeat(" ", 5000), 413},
    }

    for _, c := range casos {
        t.Run(c.nome, func(t *testing.T) {
            req := httptest.NewRequest(c.metodo, "/resumo", strings.NewReader(c.corpo))
            req.Header.Set("Content-Type", c.formato)
            w := httptest.NewRecorder()
            handler.ServeHTTP(w, req)

            if w.Code != c.status {
                t.Fatalf("status %d, esperado %d, corpo %s", w.Code, c.status, w.Body)
            }
            if w.Code == http.StatusOK {
                var resultado Resumo
                if err := json.Unmarshal(w.Body.Bytes(), &resultado); err != nil {
                    t.Fatal(err)
                }
                if resultado.Total != 50 || resultado.Sessoes != 3 {
                    t.Fatalf("resumo inesperado: %+v", resultado)
                }
            }
        })
    }
}
```

Execute os testes, isole um caso e abra o relatório de cobertura.

```bash
go fmt ./...
go test -v ./...
go test -run '^TestResumoHTTP$/^campo$' -v
go test -coverprofile=perfil.out ./...
go tool cover -func=perfil.out
go vet ./...
```

`httptest.NewRequest` cria uma requisição recebida pelo servidor. `httptest.NewRecorder` guarda cabeçalhos, status e corpo escritos pelo handler. Como o teste usa `rotas()`, ele também verifica o comportamento do roteador. Uma chamada direta a `resumo` deixaria de testar a restrição de método.

## Exercício e resposta

Comente temporariamente `dec.DisallowUnknownFields()` no programa. Qual teste acusa o problema?

O caso `campo` deixa de receber 400. O decodificador ignora `tempo` e a validação passa a enxergar uma lista ausente, retornando 422. Os dois códigos são erros, mas o teste identifica qual regra foi quebrada. Restaure a linha e rode a suíte novamente.

Para testar a média opcional, confira os campos escalares de `Resumo` separadamente. Se houver sessões, exija um ponteiro não nulo e compare o valor apontado com uma tolerância adequada. Comparar dois ponteiros com `==` verifica se guardam o mesmo endereço, algo diferente de comparar os números armazenados.
