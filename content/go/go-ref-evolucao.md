A compatibilidade de Go 1 busca preservar o funcionamento do código escrito segundo a linguagem e as APIs estáveis. Ainda assim, um projeto depende de bibliotecas externas, de ferramentas e de detalhes do sistema operacional. Vamos separar essas condições antes de atribuir uma mudança de resultado ao compilador.

## Identifique o que está sendo comparado

```bash
go version
go env GOOS GOARCH CGO_ENABLED GOMOD GOWORK
go list -m all
go test -count=1 ./...
```

Guarde os resultados de uma execução em cada ambiente. Ao comparar executáveis já prontos, `go version -m caminho/do/binario` pode revelar a versão do Go, dependências e opções gravadas durante o build. O [histórico de releases](https://go.dev/doc/devel/release) identifica a série e as correções publicadas. As [notas do Go 1.27](https://go.dev/doc/go1.27) explicam mudanças em ferramentas, linguagem e packages.

Não dependa da ordem de iteração de um map, do texto exato de erros sem garantia de estabilidade ou de detalhes internos do runtime. O package `unsafe` e as funcionalidades experimentais têm restrições próprias. Uma correção de segurança também pode exigir comportamento diferente do observado no passado.

## Verifique a telemetria separadamente

O comando `go telemetry` informa o modo atual da [telemetria de ferramentas](https://go.dev/doc/telemetry). O modo `off` desativa coleta e envio. O modo `local` registra contadores na máquina sem enviá-los. O modo `on` permite envio periódico conforme as regras do projeto. `go env GOTELEMETRYDIR` mostra a pasta de dados. Essa configuração da ferramenta é separada dos logs e das métricas que seu programa decide produzir.

## Da dúvida à contribuição

Quando um caso parece contrariar a documentação, reduza-o até obter um programa curto. Remova nomes internos, dados de clientes e credenciais. Compare o resultado com a especificação, as notas da versão e os relatos existentes. Registre sistema, versão, passos e resultado esperado. O comando `go bug` ajuda a preparar um relato. Revise os dados antes de qualquer envio.

O [guia de contribuição](https://go.dev/doc/contribute) descreve as etapas de revisão, os requisitos de contribuição e como enviar mudanças com testes. Para um possível problema de segurança, use o [canal privado do projeto](https://go.dev/security/), seguindo as instruções de comunicação responsável.

## Exercício resolvido

Um teste compara a lista de chaves de um map com uma ordem fixa e passou a falhar após a atualização. A mudança comprova uma quebra de compatibilidade? A linguagem não garante essa ordem. Ordene as chaves antes de comparar se o contrato exigir ordem alfabética, ou compare os elementos sem depender da posição quando a ordem for irrelevante.
