Vamos construir uma pequena API que calcula o tempo estudado. A interface pode ser chamada por uma página em JavaScript, um cliente Vue ou um teste em Go. Neste projeto, a API não guarda dados. Ela calcula a resposta a partir da requisição recebida.

## O contrato vem primeiro

O cliente envia `POST /resumo` com o tipo `application/json`. O corpo contém uma chave `minutos` com uma lista de durações inteiras. Uma lista vazia representa um dia sem sessões. A ausência da chave representa uma mensagem incompleta.

```json
{"minutos":[15,25,10]}
```

A resposta esperada tem três sessões e 50 minutos.

```json
{"sessoes":3,"total":50}
```

Vamos aceitar até 100 sessões por requisição e de 1 a 1440 minutos por sessão. São regras deste exercício. Elas também dão um limite simples para a soma. O corpo inteiro fica limitado a 4 KiB.

## Inicie o módulo

Use Go 1.22 ou posterior para os padrões de rota com método HTTP.

```bash
mkdir resumo
cd resumo
go mod init exemplo.local/resumo
```

Crie `main.go`. Estude o programa em três passagens. Primeiro localize o cálculo, depois a transformação entre JSON e Go e, por último, o código que atende as requisições.

```go
package main

import (
    "encoding/json"
    "errors"
    "io"
    "log"
    "mime"
    "net/http"
    "time"
)

type Entrada struct {
    Minutos []int `json:"minutos"`
}

type Resumo struct {
    Sessoes int `json:"sessoes"`
    Total   int `json:"total"`
}

func calcular(minutos []int) (Resumo, error) {
    if minutos == nil || len(minutos) > 100 {
        return Resumo{}, errors.New("informe de 0 a 100 sessões")
    }
    resultado := Resumo{Sessoes: len(minutos)}
    for _, valor := range minutos {
        if valor < 1 || valor > 1440 {
            return Resumo{}, errors.New("duração fora do intervalo")
        }
        resultado.Total += valor
    }
    return resultado, nil
}

func responder(w http.ResponseWriter, status int, valor any) {
    w.Header().Set("Content-Type", "application/json; charset=utf-8")
    w.WriteHeader(status)
    if err := json.NewEncoder(w).Encode(valor); err != nil {
        log.Printf("resposta interrompida: %v", err)
    }
}

func resumo(w http.ResponseWriter, r *http.Request) {
    falha := func(status int, mensagem string) {
        responder(w, status, map[string]string{"erro": mensagem})
    }

    tipo, _, err := mime.ParseMediaType(r.Header.Get("Content-Type"))
    if err != nil || tipo != "application/json" {
        falha(http.StatusUnsupportedMediaType, "use application/json")
        return
    }

    r.Body = http.MaxBytesReader(w, r.Body, 4096)
    dec := json.NewDecoder(r.Body)
    dec.DisallowUnknownFields()
    var entrada Entrada
    err = dec.Decode(&entrada)
    if err == nil {
        var extra any
        if proximo := dec.Decode(&extra); proximo != io.EOF {
            err = errors.New("dados adicionais")
            if proximo != nil {
                err = proximo
            }
        }
    }
    if err != nil {
        var excesso *http.MaxBytesError
        if errors.As(err, &excesso) {
            falha(http.StatusRequestEntityTooLarge, "corpo muito grande")
        } else {
            falha(http.StatusBadRequest, "JSON inválido ou inesperado")
        }
        return
    }

    resultado, err := calcular(entrada.Minutos)
    if err != nil {
        falha(http.StatusUnprocessableEntity, err.Error())
        return
    }
    responder(w, http.StatusOK, resultado)
}

func rotas() http.Handler {
    mux := http.NewServeMux()
    mux.HandleFunc("POST /resumo", resumo)
    return mux
}

func main() {
    servidor := &http.Server{
        Addr:              "127.0.0.1:8080",
        Handler:           rotas(),
        ReadHeaderTimeout: 3 * time.Second,
        ReadTimeout:       5 * time.Second,
        WriteTimeout:      5 * time.Second,
        IdleTimeout:       30 * time.Second,
    }
    log.Println("Servidor local em http://127.0.0.1:8080")
    log.Fatal(servidor.ListenAndServe())
}
```

## Experimente no terminal

Rode `go fmt ./...` e depois `go run .`. Abra outro terminal para enviar um exemplo com `curl`.

```bash
curl -i http://127.0.0.1:8080/resumo \
  -H 'Content-Type: application/json' \
  -d '{"minutos":[15,25,10]}'
```

A API escuta apenas na própria máquina. Para encerrar o processo, use Ctrl+C no primeiro terminal.

## O que acontece em cada camada

A função `calcular` trabalha com números e retorna um valor ou um erro. Ela pode ser testada sem abrir uma conexão de rede. Os campos exportados das estruturas começam com maiúsculas e as etiquetas JSON definem os nomes vistos pelo navegador.

O handler confere o tipo de conteúdo, limita o tamanho do corpo e rejeita campos desconhecidos. Uma segunda chamada a `Decode` espera o fim do fluxo para detectar outro objeto vindo depois do primeiro. Um único `Decode` aceitaria o primeiro valor e deixaria o restante sem leitura.

O pacote clássico `encoding/json` aceita nomes de campos sem distinguir maiúsculas de minúsculas em alguns casos e aceita chaves repetidas. `DisallowUnknownFields` sozinho não resolve essas duas questões. Se o contrato exigir análise mais estrita, compare os padrões de [encoding/json/v2](https://go.dev/doc/go1.27#jsonv2).

A função `rotas` devolve um `http.Handler`. Isso permite usar a mesma aplicação tanto com o servidor real quanto com `httptest`. Cada requisição recebe suas próprias variáveis. Nenhum map global armazena resultados.

## Como chamar a partir do navegador

Em uma aplicação na mesma origem da API, uma função JavaScript pode enviar os valores assim.

```javascript
async function buscarResumo(minutos) {
  const resposta = await fetch("/resumo", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ minutos })
  })
  const dados = await resposta.json()
  if (!resposta.ok) throw new Error(dados.erro ?? "Não foi possível calcular")
  return dados
}
```

Este exemplo Go atende apenas a rota da API. Para testá-lo com uma interface em outra porta, configure um proxy de desenvolvimento que encaminhe `/resumo` para `http://127.0.0.1:8080`. Se estiver usando um framework como Laravel Go, preserve o cálculo independente e adapte a leitura da requisição e a escrita da resposta ao contexto do framework.

## Exercício com solução

Acrescente um campo de média. O que fazer quando não houver sessões? Uma alternativa é representar a ausência da média por `null`. Acrescente à estrutura `Resumo` o campo abaixo.

```go
Media *float64 `json:"media"`
```

Antes do retorno bem-sucedido de `calcular`, trate o caso não vazio.

```go
if resultado.Sessoes > 0 {
    media := float64(resultado.Total) / float64(resultado.Sessoes)
    resultado.Media = &media
}
```

Com zero sessões, o ponteiro permanece `nil` e o JSON contém `null`. Faça a comparação com os testes da próxima aula antes de adicionar o novo campo, pois o formato esperado vai mudar.
