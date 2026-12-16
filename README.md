# Caderno

[Estudar agora](https://gothout.github.io/caderno/) · [Linha do tempo](https://gothout.github.io/caderno/#/plano) · [Excursão pelo Laravel Go](https://gothout.github.io/caderno/#/aula/laravel/arquitetura) · [Baixar os audiobooks](https://github.com/gothout/caderno/releases/tag/audios-v2)

Uma biblioteca em português brasileiro para aprender a construir uma aplicação web. As 467 aulas combinam leitura, exemplos, perguntas de revisão e episódios para ouvir no caminho.

![Início do Caderno com a aula de Go e as seis trilhas](docs/inicio.png)

## Por onde começar

Abra o [plano de estudos](https://gothout.github.io/caderno/#/plano) para ver um caminho de 98 aulas. A primeira etapa apresenta Go. Depois você monta uma estante com HTML, CSS e JavaScript, prepara o servidor com Laravel Go e conecta a interface com Vue. A seção **Para hoje** sugere leituras de acordo com o tempo disponível. Qualquer etapa pode ser aberta a qualquer momento.

![Plano de estudos com progresso, localização e sugestões de leitura](docs/linha-do-tempo.png)

Quer entender o que acontece quando você toca no livro 42 no celular? A [excursão de arquitetura](https://gothout.github.io/caderno/#/aula/laravel/arquitetura) acompanha o pedido até o banco de dados e a volta da resposta. Depois veja [como declarar uma rota](https://gothout.github.io/caderno/#/aula/laravel/routing) com `go.laravel.com/config`, `go.laravel.com/routing` e `go.laravel.com/web`.

## Biblioteca

Cada trilha tem abas de aulas e de documentação. Na segunda aba, abra o índice de consulta e procure por `net/http.ListenAndServe`, `Array.prototype.map()` ou `go.laravel.com/web`. A entrada traz uma explicação em português e um atalho para estudar o tema.

| Documentação | Total de aulas na trilha | O que estudar |
| --- | ---: | --- |
| [Go](https://gothout.github.io/caderno/#/trilha/go/docs) | 136 | O Tour, os tutoriais, Effective Go, módulos, concorrência, a especificação e o modelo de memória. Consulte os 185 pacotes públicos da biblioteca padrão do Go 1.27.4. |
| [HTML](https://gothout.github.io/caderno/#/trilha/html/docs) | 33 | Estrutura, conteúdo, mídia, acessibilidade e formulários. O índice descreve 138 elementos e 511 entradas de atributos e recursos. |
| [CSS](https://gothout.github.io/caderno/#/trilha/css/docs) | 37 | Cascata, fontes, layout, responsividade e animações. A consulta inclui 792 propriedades, regras @, seletores, tipos e funções. |
| [JavaScript](https://gothout.github.io/caderno/#/trilha/javascript/docs) | 91 | 15 aulas de projeto, 36 capítulos sobre o JavaScript Guide e 40 de referência. Busque objetos, métodos, operadores e sintaxe. |
| [Laravel Go](https://gothout.github.io/caderno/#/trilha/laravel/docs) | 74 | 5 aulas de arquitetura, 63 capítulos da documentação main e 6 guias adicionais da v0.4.0. Consulte a função de cada um dos 73 pacotes públicos. |
| [Vue.js](https://gothout.github.io/caderno/#/trilha/vue/docs) | 96 | 15 aulas de projeto, 51 capítulos do guia, 28 da API, glossário e códigos de erro. A consulta inclui 207 itens da API. |

Na primeira aula de cada trilha de front-end, abra **Pratique** ao fim do texto. Edite o exemplo, execute e compare o resultado. O laboratório é limitado às construções indicadas em cada exercício. A execução de JavaScript é isolada da página e tem limite de um segundo.

## Leitura e áudio no celular

<img src="docs/leitor-no-celular.png" width="285" alt="Leitor no celular com glossário, índice e o mapa da requisição">

- Toque numa palavra sublinhada para consultar o glossário sem sair do ponto de leitura. Os termos que aparecem na documentação, como WebSocket, Reverb e middleware, são explicados em português. No computador, `Ctrl K` ou `Cmd K` abre a busca.
- Em **Ajustes**, escolha o tema e o tamanho do texto. Para continuar amanhã, salve a aula ou faça uma anotação. A busca e a leitura ficam disponíveis offline depois que o aviso de disponibilidade aparecer em Ajustes. O navegador pode liberar esse espaço se o dispositivo ficar sem armazenamento.
- Você pode adicionar o site à tela inicial pelo menu do navegador. O progresso, as anotações e o ponto de reprodução ficam no armazenamento local do navegador. Para mudar de aparelho, use **Ajustes → Exportar**, transfira o arquivo com as suas notas e use **Importar** no destino. A importação substitui os dados daquele navegador depois da confirmação. Não há login ou sincronização automática.
- Em [Podcasts](https://gothout.github.io/caderno/#/podcasts), escolha um episódio ou baixe o livro completo de cada trilha. Para ouvir offline, baixe o MP3 antes de sair e abra-o em um reprodutor do aparelho. A reprodução no site requer conexão com o servidor.
- Os episódios têm voz sintética Santa, perguntas de abertura, pausas e uma proposta de revisão. Eles acompanham as explicações das aulas. Para copiar código, estudar uma tabela ou conferir a grafia de um comando, use a versão escrita. Os seis livros reúnem os mesmos episódios com capítulos ID3.

## Fontes e escopo

Esta edição independente organiza as fontes de estudo em capítulos com explicações próprias, exemplos e exercícios em português brasileiro. Alguns assuntos são reunidos e outros são condensados. As consultas locais oferecem uma descrição rápida. Para os detalhes de cada parâmetro, as variantes de compatibilidade, os textos normativos e o histórico de versões, use os links das fontes. Os podcasts acompanham as aulas. As fichas de consulta, tabelas e assinaturas ficam disponíveis para leitura.

A base de Laravel Go segue a estrutura das 1.134 seções, 1.663 blocos de exemplo e 115 tabelas da [revisão da documentação main](https://github.com/laravel/go-framework/tree/4eaacc945af8d240f2fb3a599e0d3486b3c65fe1/docs). Os exemplos usam o módulo público `go.laravel.com`. O servidor e o índice de assinaturas usam [v0.4.0](https://github.com/laravel/go-framework/tree/v0.4.0). Alguns trechos de código mostram só a parte em discussão e dependem do restante do projeto.

Os créditos dos textos e áudios indicam a origem e as licenças de [Go](content/go/CREDITS.txt), [HTML](content/html/CREDITS.txt), [CSS](content/css/CREDITS.txt), [JavaScript](content/javascript/CREDITS.txt), [Laravel Go](content/laravel/CREDITS.txt), [Vue.js](content/vue/CREDITS.txt). Veja também as [licenças das fontes e componentes](public/licencas/), as [decisões de design](docs/design.md) e a [origem das ilustrações](docs/ilustracao.md).

## Executar no computador

Use Node.js 24 com npm, curl e tar. Na raiz do projeto, rode os comandos a seguir.

```sh
npm ci
npm run audio
npm run dev
```

Abra o endereço informado pelo Vite. O comando `npm run audio` baixa os episódios da release, confere o SHA-256 e instala os arquivos em `public/audio`. Pule esse comando se quiser apenas o texto. Consulte [como gerar os áudios](tools/audio/README.md) para recriar as gravações localmente.

Para estudar o exemplo de API em Laravel Go, instale também Go 1.27 e execute a versão compilada.

```sh
npm run build
cd server
go test ./...
go run .
```

Acesse [o site local](http://127.0.0.1:8000/) e [a API do livro 42](http://127.0.0.1:8000/api/livros/42). O [servidor de estudo](server/README.md) usa Laravel Go v0.4.0. A publicação do GitHub Pages serve a interface estática, os textos e os episódios. A API de exemplo roda localmente.

## Manter e testar

As aulas ficam em `content/<trilha>` e seguem a ordem do `index.json` de cada pasta. As tabelas complementares de Laravel Go ficam em `content/laravel/consulta`. Depois de editar, rode `npm run content` para recriar a busca, o catálogo e a versão de leitura. Atualize as perguntas em `tools/audio/perguntas*.txt` e refaça os episódios afetados quando a narração mudar.

```sh
npm run build
npm test
AUDIO_COMPLETO=1 npm test
npx playwright install chromium
npm run preview -- --host 127.0.0.1 --port 4317
```

Com o servidor ligado, rode `npm run test:browser` em outro terminal. O teste com áudio exige os MP3 da edição. Use a variável `SITE` para testar outra URL com barra final. A [publicação no Pages](.github/workflows/pages.yml) é manual e só avança se o catálogo e as gravações corresponderem.
