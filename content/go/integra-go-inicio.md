A linguagem de programação Go é um projeto de código aberto criado para tornar quem programa mais produtivo.

Go é uma linguagem expressiva, concisa, clara e eficiente. Seus mecanismos de concorrência facilitam a criação de programas que aproveitam ao máximo máquinas com vários núcleos e computadores em rede. Seu sistema de tipos inovador permite construir programas flexíveis e modulares. A compilação para código de máquina é rápida, com a conveniência da coleta de lixo e os recursos de reflexão em tempo de execução. É uma linguagem veloz, compilada e com tipagem estática que, ao programar, dá a sensação de usar uma linguagem interpretada e com tipagem dinâmica.

<a name="getting-started"></a>
## Primeiros passos

<a name="installing"></a>
### [Instalação do Go](https://go.dev/doc/install)

Instruções para baixar e instalar o Go.

<a name="get-started-tutorial"></a>
### [Tutorial de primeiros passos](https://go.dev/doc/tutorial/getting-started.html)

Um tutorial curto de “Olá, mundo” para começar. Conheça um pouco do código, das ferramentas, dos pacotes e dos módulos de Go.

<a name="create-module-tutorial"></a>
### [Tutorial de criação de um módulo](https://go.dev/doc/tutorial/create-module.html)

Uma sequência de tópicos curtos que apresenta funções, tratamento de erros, arrays, maps, testes unitários e compilação.

<a name="workspaces-tutorial"></a>
### [Primeiros passos com workspaces de vários módulos](https://go.dev/doc/tutorial/workspaces.html)

Aprenda o essencial para criar e usar um workspace com vários módulos em Go. Esse tipo de workspace é útil quando uma mudança afeta mais de um módulo.

<a name="web-service-gin-tutorial"></a>
### [Como desenvolver uma API RESTful com Go e Gin](https://go.dev/doc/tutorial/web-service-gin.html)

Conheça os fundamentos da criação de uma API de serviço web RESTful com Go e o framework web Gin.

<a name="generics-tutorial"></a>
### [Primeiros passos com generics](https://go.dev/doc/tutorial/generics.html)

Com generics, você pode declarar e usar funções ou tipos que aceitam qualquer tipo de um conjunto. Quem faz a chamada informa o tipo a utilizar.

<a name="fuzz-tutorial"></a>
### [Primeiros passos com fuzzing](https://go.dev/doc/tutorial/fuzz.html)

O fuzzing pode gerar entradas para seus testes que revelam casos extremos e problemas de segurança que poderiam ter passado despercebidos.

<a name="writing-web-applications"></a>
### [Como escrever aplicações web](https://go.dev/doc/articles/wiki/)

Construa uma aplicação web simples.

<a name="code"></a>
### [Como escrever código em Go](https://go.dev/doc/code.html)

O documento ensina a desenvolver um conjunto simples de pacotes Go dentro de um módulo e a usar o [comando `go`](https://go.dev/cmd/go/) para compilar e testar os pacotes.

<a name="go_tour"></a>
### [Um Tour por Go](https://go.dev/tour/)

Uma introdução interativa ao Go em quatro partes. A primeira aborda a sintaxe básica e as estruturas de dados. A segunda trata de métodos e interfaces. A terceira apresenta generics. A quarta introduz os recursos fundamentais de concorrência do Go. Cada parte termina com alguns exercícios para você praticar o que aprendeu. Dá para [fazer o Tour online](https://go.dev/tour/) ou instalá-lo localmente com o comando abaixo.

```shell
go install golang.org/x/website/tour@latest
```

<!-- fala: Para instalar a versão mais recente do Tour, use go install, seguido de golang ponto org, barra xis, barra website, barra tour, arroba latest. -->

O comando coloca o executável `tour` no diretório `bin` do seu [`GOPATH`](https://go.dev/cmd/go/#hdr-GOPATH_and_Modules).

<a name="learning"></a>
## Como usar e entender o Go

<a name="effective_go"></a>
### [Effective Go](https://go.dev/doc/effective_go.html)

Dicas para escrever código claro e idiomático em Go. É uma leitura essencial para quem está começando na linguagem. O documento complementa o Tour e a especificação da linguagem. Leia esses dois materiais primeiro.

<a name="faq"></a>
### [Perguntas frequentes](https://go.dev/doc/faq)

Respostas às dúvidas mais comuns sobre o Go.

<a name="editors"></a>
### [Plugins de editores e IDEs](https://go.dev/doc/editors.html)

Um panorama dos plugins e ambientes de desenvolvimento com suporte a Go mais usados.

<a name="diagnostics"></a>
### [Diagnóstico](https://go.dev/doc/diagnostics.html)

Uma visão geral das ferramentas e dos métodos de diagnóstico de problemas em programas Go.

<a name="gc-guide"></a>
### [Guia do garbage collector do Go](https://go.dev/doc/gc-guide)

Entenda como o Go gerencia a memória e como tirar o melhor proveito desse gerenciamento.

<a name="dependencies"></a>
### [Gerenciamento de dependências](https://go.dev/doc/modules/managing-dependencies)

Quando seu código usa pacotes externos, esses pacotes, distribuídos em módulos, passam a ser dependências do projeto.

<a name="fuzzing"></a>
### [Fuzzing](https://go.dev/security/fuzz)

Página principal da documentação do fuzzing em Go.

<a name="coverage"></a>
### [Cobertura de testes de aplicações Go](https://go.dev/doc/build-cover)

Página principal da documentação sobre testes de cobertura de aplicações em Go.

<a name="pgo"></a>
### [Otimização guiada por perfil](https://go.dev/doc/pgo)

Página principal da documentação de otimização guiada por perfil, ou PGO, de aplicações Go.

<a name="jsonv2-migration"></a>
### [Guia de migração para `encoding/json/v2`](https://go.dev/doc/jsonv2-migration)

Um passo a passo para migrar com segurança de `encoding/json` para `encoding/json/v2`.

<a name="references"></a>
## Referências

<a name="pkg"></a>
### [Documentação dos pacotes](https://go.dev/pkg/)

A documentação da biblioteca padrão do Go.

<a name="cmd"></a>
### [Documentação dos comandos](https://go.dev/doc/cmd)

A documentação das ferramentas do Go.

<a name="spec"></a>
### [Especificação da linguagem](https://go.dev/ref/spec)

A especificação oficial da linguagem Go.

<a name="mod"></a>
### [Referência de módulos Go](https://go.dev/ref/mod)

Um manual detalhado do sistema de gerenciamento de dependências do Go.

### [Referência do arquivo `go.mod`](https://go.dev/doc/modules/gomod-ref)

Consulte as diretivas que você pode incluir em um arquivo `go.mod`.

<a name="go_mem"></a>
### [O modelo de memória do Go](https://go.dev/ref/mem)

O documento especifica em quais condições uma leitura de variável feita por uma goroutine tem a garantia de enxergar os valores que outra goroutine gravou na mesma variável.

<a name="contributing"></a>
### [Guia de contribuição](https://go.dev/doc/contribute)

Como contribuir com o projeto Go.

<a name="release"></a>
### [Histórico de versões](https://go.dev/doc/devel/release.html)

Um resumo das mudanças entre versões do Go.

<a name="data-access"></a>
## Acesso a bancos de dados

<a name="data-access-tutorial"></a>
### [Tutorial de acesso a um banco de dados relacional](https://go.dev/doc/tutorial/database-access)

Conheça os fundamentos do acesso a um banco relacional com Go e o pacote `database/sql` da biblioteca padrão.

<a name="accessing-databases"></a>
### [Acesso a bancos de dados relacionais](https://go.dev/doc/database/index)

Uma visão geral dos recursos de acesso a dados do Go.

<a name="open-handle"></a>
### [Como abrir um handle para o banco de dados](https://go.dev/doc/database/open-handle)

Você usa um handle do Go para executar operações no banco. Ao abrir esse handle com as propriedades da conexão, ele passa a representar um pool de conexões que administra para você.

<a name="change-data"></a>
### [Como executar instruções SQL que não retornam dados](https://go.dev/doc/database/change-data)

Para operações que podem alterar o banco de dados, como `INSERT`, `UPDATE` e `DELETE`, use os métodos `Exec`.

<a name="querying"></a>
### [Como consultar dados](https://go.dev/doc/database/querying)

Para instruções `SELECT` que retornam os dados da consulta, use o método `Query` ou `QueryRow`.

<a name="prepared-statements"></a>
### [Como usar prepared statements](https://go.dev/doc/database/prepared-statements)

Preparar uma instrução para uso repetido pode acelerar um pouco o código. Assim você evita o custo de recriar a instrução a cada vez que o programa executa a operação no banco.

<a name="execute-transactions"></a>
### [Como executar transações](https://go.dev/doc/database/execute-transactions)

O tipo `sql.Tx` exporta métodos que representam operações específicas de uma transação, como `Commit` e `Rollback`, e também os métodos que você usa nas operações comuns de banco de dados.

<a name="cancel-operations"></a>
### [Como cancelar operações em andamento no banco](https://go.dev/doc/database/cancel-operations)

Com [`context.Context`](https://pkg.go.dev/context#Context), você pode fazer com que chamadas de função e serviços da aplicação parem antes de terminar e retornem um erro quando o processamento já não for necessário.

<a name="manage-connections"></a>
### [Gerenciamento de conexões](https://go.dev/doc/database/manage-connections)

Em programas mais avançados, talvez seja preciso ajustar os parâmetros do pool de conexões ou lidar diretamente com as conexões.

<a name="sql-injection"></a>
### [Como evitar o risco de SQL injection](https://go.dev/doc/database/sql-injection)

Para evitar o risco de SQL injection, passe os valores dos parâmetros SQL como argumentos das funções do pacote `sql`.

<a name="developing-modules"></a>
## Desenvolvimento de módulos

<a name="modules-develop-publish"></a>
### [Como desenvolver e publicar módulos](https://go.dev/doc/modules/developing)

Você pode reunir pacotes relacionados em módulos e publicá-los para que outros desenvolvedores os usem. Este tópico apresenta o processo de desenvolvimento e publicação de módulos.

<a name="modules-release-workflow"></a>
### [Fluxo de publicação e versionamento de módulos](https://go.dev/doc/modules/release-workflow)

Quando desenvolve módulos para outras pessoas, você pode seguir um processo que ajude a oferecer uma experiência confiável e consistente a quem usa o módulo. Este tópico descreve as principais etapas desse processo.

<a name="modules-managing-source"></a>
### [Gerenciamento do código-fonte de um módulo](https://go.dev/doc/modules/managing-source)

Se você desenvolve módulos que pretende publicar para uso de outras pessoas, as convenções de repositório descritas aqui ajudam a tornar esses módulos mais fáceis de usar.

<a name="modules-layout"></a>
### [Como organizar um módulo Go](https://go.dev/doc/modules/layout)

Qual é a melhor maneira de organizar os arquivos e diretórios de um projeto típico em Go? Veja algumas estruturas comuns de acordo com o tipo de módulo que você tem.

<a name="modules-major-version"></a>
### [Como desenvolver uma nova versão principal](https://go.dev/doc/modules/major-version)

Uma atualização da versão principal pode afetar muito quem usa o módulo, pois inclui mudanças incompatíveis e representa um módulo novo. Veja os detalhes neste tópico.

<a name="modules-publishing"></a>
### [Como publicar um módulo](https://go.dev/doc/modules/publishing)

Para disponibilizar seu módulo a outros desenvolvedores, publique-o de modo que as ferramentas do Go possam encontrá-lo. Depois da publicação, quem importar os pacotes poderá resolver a dependência do módulo com comandos como `go get`.

<a name="modules-version-numbers"></a>
### [Numeração de versões dos módulos](https://go.dev/doc/modules/version-numbers)

Quem desenvolve um módulo usa cada parte do número da versão para indicar a estabilidade e a compatibilidade com as versões anteriores. A cada publicação, o número da versão lançada reflete especificamente a natureza das mudanças desde a publicação anterior.

<a name="talks"></a>
## Palestras

<a name="video_tour_of_go"></a>
### [Um Tour de Go em vídeo](https://research.swtch.com/gotour)

Interfaces, reflexão e concorrência são três características que tornam Go rápido, divertido e produtivo. A palestra mostra as três na construção de um pequeno programa que percorre páginas da web.

<a name="go_code_that_grows"></a>
### [Código que cresce sem perder a simplicidade](https://vimeo.com/53221560)

Uma das principais metas de projeto do Go é a adaptabilidade do código. Deve ser fácil começar com uma solução simples e ampliá-la de forma clara e natural. Nesta palestra, Andrew Gerrand apresenta um servidor de conversa aleatória que forma pares com as conexões TCP que recebe. Em seguida, usa os recursos de concorrência, as interfaces e a biblioteca padrão do Go para acrescentar uma interface web e outras funcionalidades. Mesmo com uma mudança profunda na função do programa, a flexibilidade do Go permite preservar a estrutura original enquanto ele cresce.

<a name="go_concurrency_patterns"></a>
### [Padrões de concorrência em Go](https://www.youtube.com/watch?v=f6kdp27TYZs)

A concorrência é fundamental para projetar serviços de rede de alto desempenho. As primitivas de concorrência do Go, as goroutines e os channels, oferecem uma maneira simples e eficiente de expressar a execução concorrente. Nesta palestra, vemos como resolver problemas difíceis de concorrência com soluções elegantes e código Go simples.

<a name="advanced_go_concurrency_patterns"></a>
### [Padrões avançados de concorrência em Go](https://www.youtube.com/watch?v=QDDwwePbDtw)

A palestra parte de *Padrões de concorrência em Go* para se aprofundar nas primitivas de concorrência da linguagem.

<a name="talks_more"></a>
#### Mais palestras

Para encontrar outras palestras sobre Go, consulte o [site Go Talks](https://go.dev/talks) e a [página da wiki](https://go.dev/wiki/GoTalks).

<a name="codewalks"></a>
## Leituras guiadas de código

Explore programas Go com explicações ao longo do caminho.

- [Funções de primeira classe em Go](https://go.dev/doc/codewalk/functions)

- [Geração de texto arbitrário com um algoritmo de cadeia de Markov](https://go.dev/doc/codewalk/markov)

- [Compartilhe memória por meio da comunicação](https://go.dev/doc/codewalk/sharemem)

### Linguagem

- [JSON-RPC, uma história de interfaces](https://go.dev/blog/json-rpc-tale-of-interfaces)

- [A sintaxe de declarações do Go](https://go.dev/blog/gos-declaration-syntax)

- [Defer, panic e recover](https://go.dev/blog/defer-panic-and-recover)

- [Padrões de concorrência em Go para limitar a espera e seguir adiante](https://go.dev/blog/go-concurrency-patterns-timing-out-and)

- [Slices em Go, como usar e como funcionam por dentro](https://go.dev/blog/go-slices-usage-and-internals)

- [Um decodificador de GIF como exercício de interfaces em Go](https://go.dev/blog/gif-decoder-exercise-in-go-interfaces)

- [Tratamento de erros em Go](https://go.dev/blog/error-handling-and-go)

### Pacotes

- [Como trabalhar com JSON](https://go.dev/doc/tutorial/json) apresenta o uso do pacote [`json`](https://go.dev/pkg/encoding/json/v2).

- [Dados em gobs](https://go.dev/blog/gobs-of-data) explica o projeto e o uso do pacote [`gob`](https://go.dev/pkg/encoding/gob/).

- [As leis da reflexão](https://go.dev/blog/laws-of-reflection) apresenta os fundamentos do pacote [`reflect`](https://go.dev/pkg/reflect/).

- [O pacote image do Go](https://go.dev/blog/go-image-package) apresenta os fundamentos do pacote [`image`](https://go.dev/pkg/image/).

- [O pacote image/draw do Go](https://go.dev/blog/go-imagedraw-package) apresenta os fundamentos do pacote [`image/draw`](https://go.dev/pkg/image/draw/).

### Módulos

- [Como usar módulos Go](https://go.dev/blog/using-go-modules) introduz o uso de módulos em um projeto simples.

- [Migração para módulos Go](https://go.dev/blog/migrating-to-go-modules) mostra como converter um projeto existente para usar módulos.

- [Publicação de módulos Go](https://go.dev/blog/publishing-go-modules) ensina a disponibilizar novas versões de um módulo para outras pessoas.

- [Módulos Go na versão 2 e posteriores](https://go.dev/blog/v2-go-modules) explica como criar e publicar versões principais a partir da versão 2.

- [Como manter seus módulos compatíveis](https://go.dev/blog/module-compatibility) ensina a preservar a compatibilidade com versões menores e correções anteriores.

### Ferramentas

- [Sobre o comando go](https://go.dev/doc/articles/go_command.html) explica por que ele foi criado, sua função, seus limites e como usá-lo.

- [Comentários de documentação em Go](https://go.dev/doc/comment) mostra como escrever uma boa documentação para seus programas.

- [Depuração de código Go com GDB](https://go.dev/doc/gdb)

- [Detector de data races](https://go.dev/doc/articles/race_detector.html) é o manual do detector de condições de corrida no acesso a dados.

- [Guia rápido do assembler do Go](https://go.dev/doc/asm) apresenta o montador usado pela linguagem.

- [C, Go e cgo](https://go.dev/blog/c-go-cgo) mostra como vincular código em C com [`cgo`](https://go.dev/cmd/cgo/).

- [Análise de desempenho de programas em Go](https://go.dev/blog/profiling-go-programs) apresenta ferramentas para medir o uso de CPU e memória pelo código.

- [Conheça o detector de data races do Go](https://go.dev/blog/race-detector) introduz o detector de condições de corrida.

- [Gopls, o servidor de linguagem para Go](https://go.dev/gopls) ensina a tirar o máximo proveito do editor ao trabalhar com Go.

<a name="wiki"></a>
## Wiki

A [Go Wiki](https://go.dev/wiki), mantida pela comunidade, inclui artigos sobre a linguagem, ferramentas e outros recursos.

Para encontrar mais materiais de estudo, veja a página [Learn](https://go.dev/wiki/Learn) da [wiki](https://go.dev/wiki).

<a name="nonenglish"></a>
## Documentação em outros idiomas

Para encontrar documentação traduzida, consulte a página [NonEnglish](https://go.dev/wiki/NonEnglish) na [wiki](https://go.dev/wiki).
