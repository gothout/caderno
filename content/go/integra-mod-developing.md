Você pode reunir pacotes relacionados em módulos e depois publicar esses módulos para que outras pessoas os usem. Aqui, vamos ver como funciona o desenvolvimento e a publicação de módulos.

Para desenvolver, publicar e usar módulos, você pode contar com os recursos a seguir.

* Um **fluxo de trabalho** para desenvolver e publicar módulos e, ao longo do tempo, lançar novas versões com alterações. Consulte [Fluxo de trabalho para desenvolver e publicar módulos](https://go.dev/doc/modules/developing#workflow).
* **Práticas de design** que ajudam quem usa o módulo a entender como ele funciona e a atualizar para novas versões sem perder a estabilidade. Consulte [Design e desenvolvimento](https://go.dev/doc/modules/developing#design).
* Um **sistema descentralizado de publicação** de módulos e obtenção do código. Você disponibiliza o módulo para outros desenvolvedores a partir do seu próprio repositório e o publica com um número de versão. Consulte [Publicação descentralizada](https://go.dev/doc/modules/developing#decentralized).
* Um **buscador de pacotes** e um site para navegar pela documentação, o pkg.go.dev, onde outros desenvolvedores podem encontrar seu módulo. Consulte [Como os pacotes são encontrados](https://go.dev/doc/modules/developing#discovery).
* Uma **convenção para numerar versões** de módulos. Ela permite comunicar a quem usa o módulo o que esperar em termos de estabilidade e compatibilidade com versões anteriores. Consulte [Versionamento](https://go.dev/doc/modules/developing#versioning).
* **Ferramentas do Go** que facilitam o gerenciamento de dependências para outros desenvolvedores. Com elas, podem obter o código-fonte do seu módulo, atualizar a versão e muito mais. Consulte [Como gerenciar dependências](https://go.dev/doc/modules/managing-dependencies).

**Veja também**

* Se você só quer usar pacotes criados por outras pessoas, vá direto ao guia [Como gerenciar dependências](https://go.dev/doc/modules/managing-dependencies).
* Para aprender alguns fundamentos do desenvolvimento de módulos na prática, acompanhe o [tutorial de criação de um módulo Go](https://go.dev/doc/tutorial/create-module).

<a name="workflow"></a>
## Fluxo de trabalho para desenvolver e publicar módulos

Ao publicar módulos para outras pessoas, adote algumas convenções para facilitar o uso desses módulos.

As etapas gerais a seguir são explicadas em mais detalhes no [fluxo de lançamento e versionamento de módulos](https://go.dev/doc/modules/release-workflow).

1. Planeje e implemente os pacotes que vão fazer parte do módulo.
2. Faça o commit do código no repositório seguindo as convenções que permitem a outras pessoas obter esse código com as ferramentas do Go.
3. Publique o módulo para que outros desenvolvedores possam encontrá-lo.
4. Ao longo do tempo, lance novas versões do módulo seguindo uma convenção de numeração que indique a estabilidade de cada versão e a compatibilidade com as anteriores.

<a name="design"></a>
## Design e desenvolvimento

Os desenvolvedores terão mais facilidade para encontrar e usar seu módulo se as funções e os pacotes dele formarem um conjunto coerente. Ao projetar a API pública do módulo, procure manter a funcionalidade bem definida e com um foco claro.

Levar em conta a compatibilidade com versões anteriores desde a fase de design e durante o desenvolvimento também facilita a atualização para quem usa o módulo. Assim, essas pessoas precisam alterar o mínimo possível em seu próprio código. Há técnicas de programação que ajudam a evitar o lançamento de versões que quebram a compatibilidade. Para conhecê-las, leia [Como manter a compatibilidade dos seus módulos](https://go.dev/blog/module-compatibility) no blog do Go.

Antes de publicar um módulo, você pode usar a diretiva `replace` para apontar para ele no sistema de arquivos local. Isso facilita escrever o código cliente que chama funções do módulo enquanto ele ainda está em desenvolvimento. Para saber mais, consulte a seção “Como desenvolver usando um módulo ainda não publicado” do [fluxo de lançamento e versionamento de módulos](https://go.dev/doc/modules/release-workflow#unpublished).

<a name="decentralized"></a>
## Publicação descentralizada

Em Go, para publicar um módulo e disponibilizá-lo a outros desenvolvedores, você marca o código com uma tag no seu repositório. Não é preciso enviar o módulo para um serviço centralizado. As ferramentas do Go podem baixá-lo de um servidor proxy ou diretamente do seu repositório. Para localizar o repositório, elas usam o caminho do módulo, que é uma URL sem o esquema, a parte como `https://`.

Depois de importar seu pacote no código, os desenvolvedores usam ferramentas do Go, entre elas o comando `go get`, para baixar o código do módulo que será usado na compilação. Para que esse modelo funcione, você segue convenções e boas práticas que permitem às ferramentas do Go obter o código-fonte do módulo diretamente do seu repositório em nome de outro desenvolvedor. Por exemplo, para localizar e baixar o módulo para os usuários, as ferramentas do Go usam o caminho que você definiu para ele e o número de versão que você colocou na tag de lançamento.

Para conhecer as convenções e boas práticas de gerenciamento do código-fonte e de publicação, consulte [Como gerenciar o código-fonte de um módulo](https://go.dev/doc/modules/managing-source).

Para seguir o processo de publicação passo a passo, consulte [Como publicar um módulo](https://go.dev/doc/modules/publishing).

<a name="discovery"></a>
## Como os pacotes são encontrados

Depois que você publicar seu módulo e alguém o baixar com as ferramentas do Go, ele passará a aparecer no site de busca de pacotes Go, o [pkg.go.dev](https://pkg.go.dev/). Lá, os desenvolvedores poderão pesquisar o módulo e ler a documentação.

Para começar a usar o módulo, o desenvolvedor importa os pacotes dele e executa o comando `go get` para baixar o código-fonte que será usado na compilação.

Para saber como os desenvolvedores encontram e usam módulos, consulte [Como gerenciar dependências](https://go.dev/doc/modules/managing-dependencies).

<a name="versioning"></a>
## Versionamento

À medida que você revisa e melhora seu módulo, atribui números de versão com base no modelo de versionamento semântico. Esses números indicam a estabilidade de cada versão e a compatibilidade com as anteriores. Isso ajuda quem usa o módulo a identificar quando ele está estável e se uma atualização pode trazer mudanças significativas de comportamento. Para indicar o número de versão, marque o código-fonte do módulo no repositório com uma tag que contenha esse número.

Para saber como desenvolver uma atualização de versão major, consulte [Como desenvolver uma nova versão major](https://go.dev/doc/modules/major-version).

Para saber como aplicar o modelo de versionamento semântico aos módulos Go, consulte [Como numerar as versões de um módulo](https://go.dev/doc/modules/version-numbers).
