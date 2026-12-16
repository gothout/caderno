Duas pessoas podem abrir o mesmo repositório e obter resultados diferentes quando suas ferramentas consultam arquivos de trabalho, caches ou proxies diferentes. O comando `go env` permite ver os valores efetivos.

## Caminhos e seleção de ferramentas

```bash
go env GOVERSION GOTOOLCHAIN
go env GOMOD GOWORK
go env GOPATH GOMODCACHE GOBIN
```

- `GOVERSION` identifica a versão das ferramentas usada pela execução atual.
- `GOTOOLCHAIN` controla a escolha das ferramentas de Go, que pode considerar as diretivas do módulo e do workspace.
- `GOMOD` é o caminho identificado para o arquivo do módulo.
- `GOWORK` mostra ou controla o workspace em uso. O valor `off` desativa o workspace para aquela configuração.
- `GOPATH` continua sendo a base padrão de alguns diretórios de ferramentas e módulos.
- `GOMODCACHE` guarda dependências baixadas. `GOBIN` indica onde instalar executáveis quando configurado.
- `GO111MODULE` é um controle histórico da operação em modo de módulos. Em projetos atuais, normalmente deixe o padrão.

## Rede e origem dos pacotes

`GOPROXY` define a sequência de fontes. `GOPRIVATE` marca padrões privados. `GONOPROXY` e `GONOSUMDB` controlam exceções de proxy e de base pública de checksums. `GOSUMDB` indica o serviço usado para autenticar somas. `GOVCS` define quais sistemas de controle de versão podem atender cada padrão.

`GOINSECURE` permite exceções de transporte para caminhos específicos em acesso direto. Essa opção não resolve um erro de checksum. Se a conexão segura falhar, investigue o endereço, os certificados e a configuração do serviço.

## Configuração temporária e persistente

No Bash, uma variável antes do comando vale só para aquela execução. A opção `go env -w` grava uma preferência persistente para o usuário. `go env -u` remove uma preferência gravada pela ferramenta. O ambiente do processo pode ter prioridade sobre essa preferência.

```bash
go env -changed
GOWORK=off go env GOWORK
go env GOWORK
```

O primeiro comando mostra configurações diferentes dos padrões em versões atuais. Ao compartilhar o resultado, remova caminhos privados e qualquer informação sensível.

## Exercício

Um teste funciona apenas fora da sua máquina. Qual comparação fazer antes de mudar o código? Confira a versão da ferramenta, o `go.mod` efetivo, o `go.work` ativo e os módulos selecionados com `go list -m all`. Uma biblioteca local pode estar substituindo a versão publicada.
