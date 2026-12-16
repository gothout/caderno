Depois de baixar uma biblioteca, como saber se o mesmo nome e a mesma versão continuam entregando os mesmos arquivos? Um **checksum** é um resumo calculado a partir do conteúdo. Uma alteração no material verificado normalmente muda esse resumo.

## Como ler go.sum

A referência distingue dois tipos de linha. O modelo abaixo usa marcadores ilustrativos no lugar dos resumos.

```text
example.com/livros v1.2.0 h1:RESUMO_DO_MODULO
example.com/livros v1.2.0/go.mod h1:RESUMO_DO_GO_MOD
```

Uma linha verifica os arquivos do módulo. A outra verifica apenas o `go.mod` daquela versão. Há situações em que a ferramenta precisa dos metadados de uma versão sem baixar todo o código. Por isso o arquivo pode trazer mais versões que a lista final de compilação.

O prefixo `h1` identifica o formato de hash usado. Na verificação do módulo, a ferramenta considera os nomes e o conteúdo dos arquivos em uma representação definida, evitando depender de detalhes da compressão do ZIP.

## O primeiro download

Quando ainda não há uma soma local conhecida, a ferramenta pode consultar uma **checksum database**, uma base que publica registros verificáveis de módulos e suas somas. A configuração padrão usa `sum.golang.org` para o conteúdo público aplicável.

O protocolo disponibiliza a consulta de uma versão, um registro assinado do estado da base e blocos de dados para conferir a consistência do histórico. Essa verificação dificulta oferecer conteúdos diferentes para a mesma versão sem que a divergência seja detectada.

## Como investigar divergências

```bash
go mod verify
go list -m all
git diff -- go.mod go.sum
```

`go mod verify` verifica o conteúdo local baixado em relação aos registros do cache. A lista de módulos informa as versões selecionadas. O diff mostra mudanças no projeto. Se surgir uma divergência, confira a origem, o histórico da tag e os registros confiáveis da equipe antes de alterar `go.sum`.

Um checksum compatível confirma integridade do conteúdo verificado. A qualidade e a segurança da lógica ainda exigem revisão, testes e análise de dependências.

## Exercício

Por que apagar o arquivo `go.sum` para fazer uma mensagem sumir seria uma resposta ruim? Porque você descartaria o valor de referência justamente quando precisa compará-lo. Investigue a divergência e preserve o histórico que a revelou.
