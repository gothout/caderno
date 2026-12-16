# Caderno

[Estudar agora](https://gothout.github.io/caderno/) · [Excursão pelo Laravel Go](https://gothout.github.io/caderno/#/aula/laravel/arquitetura) · [Plano de estudos](https://gothout.github.io/caderno/#/plano) · [Baixar os audiobooks](https://github.com/gothout/caderno/releases/tag/audios-v1)

Uma biblioteca para aprender a construir uma aplicação web. As 204 aulas em português brasileiro combinam leitura, exemplos, perguntas de revisão e episódios para ouvir no caminho.

![Tela de estudos com as seis trilhas](docs/inicio.png)

## Por onde começar

Imagine que você toca no livro 42 na tela do celular. O que acontece até o título aparecer? A primeira aula acompanha esse pedido do navegador até o banco de dados e de volta à tela. O mapa permite avançar e voltar para entender o papel da rota, do middleware e do handler antes de instalar qualquer ferramenta.

O plano começa com cinco aulas de arquitetura e os fundamentos de Go. Em seguida, você constrói uma estante com HTML, CSS e JavaScript, prepara o servidor e integra a página com Vue. Também dá para seguir uma trilha por vez.

| Trilha | Aulas | O que estudar |
| --- | ---: | --- |
| [Laravel Go](https://gothout.github.io/caderno/#/trilha/laravel) | 68 | Excursão pela arquitetura e 63 capítulos da documentação `main`, da instalação aos testes. |
| [Go](https://gothout.github.io/caderno/#/trilha/go) | 82 | Instalação, Tour, módulos, testes, concorrência, tutoriais de aplicações, Effective Go, modelo de memória e especificação. |
| [HTML](https://gothout.github.io/caderno/#/trilha/html) | 12 | Estrutura semântica, navegação, mídia, tabelas, acessibilidade e formulários. |
| [CSS](https://gothout.github.io/caderno/#/trilha/css) | 12 | Cascata, tipografia, Flexbox, Grid e adaptação da página para telas pequenas. |
| [JavaScript](https://gothout.github.io/caderno/#/trilha/javascript) | 15 | Funções, coleções, DOM, eventos, armazenamento, módulos, requisições e testes. |
| [Vue.js](https://gothout.github.io/caderno/#/trilha/vue) | 15 | Reatividade, componentes, formulários, integração por API e Inertia, testes e publicação. |

Na primeira aula de cada trilha de front-end, abra **Pratique** ao fim do texto. Edite o exemplo, execute e compare o resultado. O laboratório é limitado às construções indicadas em cada exercício. A execução de JavaScript é isolada da página e tem limite de um segundo.

## Leitura e áudio no celular

<img src="docs/leitor-no-celular.png" width="285" alt="Leitor no celular com glossário, índice e o mapa da requisição">

- Toque numa palavra sublinhada para consultar o glossário sem sair do ponto de leitura. Os termos que aparecem na documentação, como WebSocket, Reverb e middleware, são explicados em português. No computador, `Ctrl K` ou `Cmd K` abre a busca.
- Em **Ajustes**, escolha o tema e o tamanho do texto. Para continuar amanhã, salve a aula ou faça uma anotação. A busca e a leitura ficam disponíveis offline depois que o aviso de disponibilidade aparecer em Ajustes. O navegador pode liberar esse espaço se o dispositivo ficar sem armazenamento.
- Você pode adicionar o site à tela inicial pelo menu do navegador. O progresso, as anotações e o ponto de reprodução ficam no armazenamento local do navegador. Para mudar de aparelho, use **Ajustes → Exportar**, transfira o arquivo com as suas notas e use **Importar** no destino. A importação substitui os dados daquele navegador depois da confirmação. Não há login ou sincronização automática.
- Em [Podcasts](https://gothout.github.io/caderno/#/podcasts), escolha um episódio ou baixe o livro completo de cada trilha. Para ouvir offline, baixe o MP3 antes de sair e abra-o em um reprodutor do aparelho. A reprodução no site requer conexão com o servidor.
- Os episódios têm voz sintética Santa, perguntas de abertura, pausas e uma proposta de revisão. Eles acompanham as explicações das aulas. Para copiar código, estudar uma tabela ou conferir a grafia de um comando, use a versão escrita. Os seis livros reúnem os mesmos episódios com capítulos ID3.

## De onde vem o conteúdo

Esta edição é independente. Os textos são adaptações didáticas em português brasileiro, com exemplos, explicações e trechos condensados. Cada aula tem um link para a fonte. A trilha de Laravel Go acompanha as 1.134 seções, os 1.663 blocos de exemplo e as 115 tabelas da [documentação main](https://laravel.com/go/docs/main/installation) na revisão indicada nos [créditos do Laravel Go](content/laravel/CREDITS.txt). A versão publicada do framework pode usar imports diferentes.

A trilha de Go cobre os temas selecionados dos [guias e referências do Go](https://go.dev/doc/). O catálogo completo de pacotes e as notas de cada lançamento ficam nos sites do projeto. Consulte os [créditos de Go](content/go/CREDITS.txt). As trilhas de front-end têm exercícios próprios e indicam, entre outras fontes, [MDN](https://developer.mozilla.org/pt-BR/docs/Learn_web_development) e [Vue](https://vuejs.org/guide/introduction.html).

Os créditos também acompanham os áudios. As licenças das fontes e dos componentes estão em [licencas](public/licencas/). Veja as [decisões de design](docs/design.md) e a [origem das ilustrações](docs/ilustracao.md).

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

As aulas ficam em `content/<trilha>` e seguem a ordem do `index.json` de cada pasta. As tabelas complementares de Laravel Go ficam em `content/laravel/consulta`. Depois de editar, rode `npm run content` para recriar a busca, o catálogo e a versão de leitura. Atualize as perguntas em `tools/audio/perguntas.txt` e refaça os episódios afetados quando a narração mudar.

```sh
npm run build
npm test
AUDIO_COMPLETO=1 npm test
npx playwright install chromium
npm run preview -- --host 127.0.0.1 --port 4317
```

Com o servidor ligado, rode `npm run test:browser` em outro terminal. O teste com áudio exige os MP3 da edição. Use a variável `SITE` para testar outra URL com barra final. A [publicação no Pages](.github/workflows/pages.yml) é manual e só avança se o catálogo e as gravações corresponderem.
