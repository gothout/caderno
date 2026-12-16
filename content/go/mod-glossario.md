Ao encontrar um termo novo em uma mensagem do comando `go`, comece identificando se a ferramenta está falando da estrutura do projeto, das versões ou da origem do download.

## Organização do código

- **Package** reúne arquivos compilados juntos.
- **Import path** é o caminho usado para importar um pacote.
- **Module** é a unidade que possui uma versão e reúne um ou mais pacotes.
- **Module path** é o caminho declarado na linha `module` do arquivo `go.mod`.
- **Module root** é a pasta em que fica esse arquivo.
- **Main module** é o módulo em que a ferramenta está trabalhando. Um workspace pode reunir vários módulos principais.
- **Workspace** é o ambiente descrito em `go.work` para desenvolver módulos em conjunto.
- **Repository root** é a raiz do repositório. Ela pode ficar acima da raiz do módulo.

## Dependências e compilação

- **Direct dependency** é uma dependência cujo pacote é importado diretamente pelo módulo principal.
- **Indirect dependency** chega por outro módulo ou aparece como requisito indireto necessário à seleção.
- **Module graph** representa as exigências de versões entre módulos.
- **Build list** registra as versões escolhidas para o build atual.
- **Minimal Version Selection** é o algoritmo que reúne os requisitos mínimos de cada caminho.
- **Graph pruning** evita carregar relações dispensáveis do grafo.
- **Lazy loading** adia o carregamento de informações até surgirem as consultas que dependem delas.
- **Vendoring** mantém uma cópia de pacotes necessários ao projeto na pasta `vendor`.

## Versões

- **Major**, **minor** e **patch** são as três partes principais da versão semântica.
- **Pre-release** identifica uma versão preliminar, como `v1.2.0-rc.1`.
- **Release** é uma versão publicada sem sufixo preliminar.
- **Pseudo-version** associa uma revisão do repositório a uma versão ordenável.
- **Version query** é uma consulta como `@latest`, resolvida para uma versão concreta.
- **Retracted version** é uma versão que o autor desaconselhou para novos usos.
- **Deprecated module** é um módulo cujo autor indicou que deve deixar de ser usado.

## Download e integridade

- **Module proxy** fornece versões, metadados e arquivos de módulos.
- **Direct mode** procura o código na origem por meio do controle de versão.
- **Module cache** mantém o conteúdo já baixado.
- **Checksum** resume o conteúdo de um arquivo ou conjunto de arquivos.
- **Checksum database** mantém um histórico verificável de somas conhecidas.

## Revisão

Uma ferramenta informa que um módulo indireto teve uma versão retirada. Como descobrir o caminho até ele? Use `go mod why -m` com o caminho do módulo. Inspecione a versão selecionada com `go list -m` e consulte alternativas com `go list -m -u`. Depois de mudar um requisito, revise os arquivos de módulo e rode os testes.
