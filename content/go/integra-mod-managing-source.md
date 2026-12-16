Ao desenvolver módulos para publicar e disponibilizar a outras pessoas, você pode facilitar a vida de quem vai usá-los seguindo as convenções de organização de repositórios descritas aqui.

Este guia trata de tarefas que você pode realizar ao gerenciar o repositório de um módulo. Para entender a sequência de etapas ao passar de uma versão para a seguinte, consulte o [fluxo de lançamento e versionamento de módulos](https://go.dev/doc/modules/release-workflow).

Algumas dessas convenções são obrigatórias para os módulos. Outras são boas práticas. A leitura pressupõe que você conheça as práticas básicas de uso de módulos apresentadas em [Como gerenciar dependências](https://go.dev/doc/modules/managing-dependencies).

Para publicar módulos, o Go oferece suporte a repositórios Git, Subversion, Mercurial, Bazaar e Fossil.

Para uma visão geral do desenvolvimento de módulos, consulte [Como desenvolver e publicar módulos](https://go.dev/doc/modules/developing).

<a name="tools"></a>
## Como as ferramentas do Go encontram seu módulo publicado

No sistema descentralizado do Go para publicar módulos e obter o código deles, você pode publicar um módulo e deixar o código no seu repositório. As ferramentas do Go seguem regras de nomenclatura em que os caminhos e as tags do repositório indicam o nome do módulo e seu número de versão. Quando o repositório segue essas regras, ferramentas do Go como o [comando `go get`](https://go.dev/ref/mod#go-get) conseguem baixar o código do módulo diretamente dele.

Quando alguém usa o comando `go get` para obter o código-fonte dos pacotes importados pelo próprio código, o comando segue estas etapas.

1. A partir das declarações de `import` no código-fonte Go, identifica o caminho do módulo dentro do caminho do pacote.
2. Com uma URL derivada do caminho do módulo, localiza o código-fonte em um servidor proxy de módulos ou diretamente no repositório.
3. Localiza o código-fonte da versão a baixar, associando o número de versão do módulo à tag correspondente no repositório. Se ainda não souber qual número de versão usar, `go get` localiza a versão mais recente lançada.
4. Obtém o código-fonte do módulo e o baixa para o cache local de módulos de quem está desenvolvendo.

<a name="repository"></a>
## Como organizar o código no repositório

Seguir as convenções desta seção simplifica a manutenção e melhora a experiência de quem usa seu módulo. Colocar o código do módulo em um repositório costuma ser tão simples quanto fazer isso com qualquer outro código.

O diagrama mostra a organização do código-fonte de um módulo simples com dois pacotes.

![Hierarquia do código-fonte de um módulo com dois pacotes.](./biblioteca/go/images/source-hierarchy.png)

O primeiro commit deve incluir os arquivos da tabela a seguir.

| Arquivo | Descrição |
| --- | --- |
| `LICENSE` | A licença do módulo. |
| `go.mod` | Descreve o módulo, incluindo seu caminho, que na prática é seu nome, e suas dependências. Saiba mais na [referência de go.mod](https://go.dev/doc/modules/gomod-ref). O caminho é informado em uma diretiva `module`, como no exemplo logo abaixo. Para saber como escolher o caminho, consulte [Como gerenciar dependências](https://go.dev/doc/modules/managing-dependencies#naming_module). Você pode editar `go.mod`, mas o jeito mais confiável de alterá-lo é usar os comandos `go`. |
| `go.sum` | Contém hashes criptográficos que representam as dependências do módulo. As ferramentas do Go usam esses hashes para tentar confirmar a autenticidade dos módulos baixados. Se a confirmação falhar, o Go exibe um erro de segurança. Quando não há dependências, o arquivo fica vazio ou nem existe. Para editá-lo, use apenas o comando `go mod tidy`, que remove entradas desnecessárias. |
| Diretórios de pacotes e arquivos-fonte `.go` | Diretórios e arquivos `.go` que compõem os pacotes e o código-fonte Go do módulo. |

```text
module example.com/mymodule
```

<!-- fala: O exemplo de diretiva para o arquivo go.mod usa a palavra module seguida de example ponto com, barra, mymodule. Esse é o caminho do módulo. -->

Pela linha de comando, você pode criar um repositório vazio, adicionar os arquivos que farão parte do primeiro commit e registrar o commit com uma mensagem. Veja um exemplo com Git.

```shell
$ git init
$ git add --all
$ git commit -m "mycode: initial commit"
$ git push
```

<!-- fala: Git init cria o repositório. Git add com dois hífens e all inclui todas as alterações na preparação do commit. Git commit com a opção menos m registra a mensagem que identifica o primeiro commit do código. Depois, git push envia o commit ao repositório remoto configurado. -->

<a name="repository-scope"></a>
## Como decidir o que incluir no repositório

Publique um código em um módulo quando ele precisar ter um versionamento independente do código de outros módulos.

Organizar o repositório para abrigar um único módulo no diretório raiz ajuda a simplificar a manutenção. Isso fica ainda mais claro com o tempo, à medida que você publica versões minor e patch, abre branches para novas versões major e assim por diante. Se precisar, também pode manter vários módulos em um único repositório.

<a name="one-module-source"></a>
### Um módulo por repositório

Você pode manter um repositório com o código-fonte de um único módulo. Nesse modelo, o arquivo `go.mod` fica na raiz do repositório e os subdiretórios de pacotes com o código-fonte Go ficam abaixo dela.

Essa é a abordagem mais simples e provavelmente vai facilitar a manutenção do módulo ao longo do tempo. Assim, você evita acrescentar um caminho de diretório como prefixo do número de versão do módulo.

![Repositório com um único módulo e seus arquivos na raiz.](./biblioteca/go/images/single-module.png)

<a name="multiple-module-source"></a>
### Vários módulos em um repositório

Você pode publicar vários módulos a partir de um único repositório. É o caso, por exemplo, de manter em um repositório o código de vários módulos que você quer versionar separadamente.

Cada subdiretório que serve de raiz para um módulo precisa ter seu próprio arquivo `go.mod`.

Manter o código dos módulos em subdiretórios muda o formato da tag de versão usada na publicação. Na tag, antes do número de versão, você deve colocar o nome do subdiretório que serve de raiz para o módulo. Para saber mais, consulte [Como numerar as versões de um módulo](https://go.dev/doc/modules/version-numbers).

Por exemplo, para o módulo `example.com/mymodules/module1` do diagrama, os valores da versão v1.2.3 seriam os seguintes.

* Caminho do módulo — `example.com/mymodules/module1`
* Tag de versão — `module1/v1.2.3`
* Caminho do pacote importado por quem usa o módulo — `example.com/mymodules/module1/package1`
* Caminho e versão do módulo na diretiva `require` de quem o usa — `example.com/mymodules/module1 v1.2.3`

![Dois módulos em um único repositório, cada um com seu próprio diretório e arquivo go.mod.](./biblioteca/go/images/multiple-modules.png)
