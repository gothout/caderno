Quando você desenvolve módulos para outras pessoas, pode seguir um fluxo de trabalho que ajuda a oferecer uma experiência confiável e consistente a quem usa o módulo. Este guia apresenta as etapas gerais desse fluxo.

Para uma visão geral do desenvolvimento de módulos, consulte [Como desenvolver e publicar módulos](https://go.dev/doc/modules/developing).

**Veja também**

* Se você só quer usar pacotes externos no seu código, não deixe de ler [Como gerenciar dependências](https://go.dev/doc/modules/managing-dependencies).
* A cada lançamento, você usa o número de versão para indicar o tipo de mudança feita no módulo. Saiba mais em [Como numerar as versões de um módulo](https://go.dev/doc/modules/version-numbers).

<a name="common-steps"></a>
## Etapas comuns do fluxo de trabalho

A sequência abaixo ilustra as etapas de lançamento e versionamento de um módulo novo. Para saber mais sobre cada etapa, consulte as próximas seções.

1. **Crie um módulo** e organize o código-fonte para facilitar tanto o uso por outros desenvolvedores quanto a manutenção por você.

   Se esta é a sua primeira experiência desenvolvendo módulos, acompanhe o [tutorial de criação de um módulo Go](https://go.dev/doc/tutorial/create-module).

   No sistema descentralizado de publicação de módulos do Go, a forma de organizar o código faz diferença. Saiba mais em [Como gerenciar o código-fonte de um módulo](https://go.dev/doc/modules/managing-source).

2. Prepare o ambiente para **escrever código cliente local** que chame funções do módulo ainda não publicado.

   Antes da publicação, o módulo não está disponível pelo fluxo normal de gerenciamento de dependências com comandos como `go get`. Nessa fase, uma boa maneira de testá-lo é usá-lo a partir de um diretório local acessível pelo código que chama suas funções.

   Para saber mais sobre desenvolvimento local, consulte [Como desenvolver usando um módulo ainda não publicado](https://go.dev/doc/modules/release-workflow#unpublished).

3. Quando o código estiver pronto para outras pessoas experimentarem, **comece a publicar pré-lançamentos da v0**, como versões alpha e beta. Saiba mais em [Como publicar versões de pré-lançamento](https://go.dev/doc/modules/release-workflow#pre-release).

4. **Lance uma v0** que os usuários possam testar, ainda sem garantia de estabilidade. Saiba mais em [Como publicar a primeira versão instável](https://go.dev/doc/modules/release-workflow#first-unstable).

5. Depois de publicar a v0, você pode e deve continuar a **lançar novas versões** dela.

   Essas versões podem trazer correções de bugs (versões patch), adições à API pública do módulo (versões minor) e até mudanças incompatíveis. Como uma versão v0 não oferece garantias de estabilidade nem de compatibilidade com versões anteriores, você pode introduzir mudanças incompatíveis nessa série.

   Saiba mais em [Como publicar correções de bugs](https://go.dev/doc/modules/release-workflow#bug-fixes) e [Como publicar mudanças compatíveis na API](https://go.dev/doc/modules/release-workflow#non-breaking).

6. Ao preparar o lançamento de uma versão estável, **publique versões preliminares, como alphas e betas**. Saiba mais em [Como publicar versões de pré-lançamento](https://go.dev/doc/modules/release-workflow#pre-release).

7. Lance uma v1 como **primeira versão estável**.

   Essa é a primeira versão em que você assume compromissos de estabilidade do módulo. Saiba mais em [Como publicar a primeira versão estável](https://go.dev/doc/modules/release-workflow#first-stable).

8. Na v1, **continue corrigindo bugs** e, quando necessário, faça adições à API pública do módulo.

   Saiba mais em [Como publicar correções de bugs](https://go.dev/doc/modules/release-workflow#bug-fixes) e [Como publicar mudanças compatíveis na API](https://go.dev/doc/modules/release-workflow#non-breaking).

9. Quando não houver como evitar, publique as mudanças incompatíveis em uma **nova versão major**.

   Uma atualização de versão major, por exemplo de v1.x.x para v2.x.x, pode dar bastante trabalho a quem usa o módulo. Deixe essa opção como último recurso. Saiba mais em [Como publicar mudanças incompatíveis na API](https://go.dev/doc/modules/release-workflow#breaking).

<a name="unpublished"></a>
## Como desenvolver usando um módulo ainda não publicado

Quando você começa a desenvolver um módulo ou uma nova versão dele, ainda não fez a publicação. Antes de publicar, você não consegue usar os comandos do Go da maneira habitual para adicionar esse módulo como dependência. Nesse primeiro momento, ao escrever código cliente em outro módulo para chamar funções do módulo ainda não publicado, você precisa apontar para uma cópia no sistema de arquivos local.

Para fazer essa referência local, use a diretiva `replace` no arquivo `go.mod` do módulo cliente. Saiba mais em [Como usar o código de um módulo em um diretório local](https://go.dev/doc/modules/managing-dependencies#local_directory).

<a name="pre-release"></a>
## Como publicar versões de pré-lançamento

Você pode publicar versões preliminares para que outras pessoas experimentem o módulo e deem feedback. Uma versão de pré-lançamento não oferece garantia de estabilidade.

O número de versão recebe um identificador de pré-lançamento no fim. Para saber mais, consulte [Como numerar as versões de um módulo](https://go.dev/doc/modules/version-numbers).

Veja dois exemplos.

```text
v0.2.1-beta.1
v1.2.3-alpha
```

<!-- fala: O primeiro número é v zero ponto dois ponto um, hífen, beta ponto um. O segundo é v um ponto dois ponto três, hífen, alpha. Os sufixos indicam que as duas versões são preliminares. -->

Ao disponibilizar um pré-lançamento, lembre-se de que quem quiser usá-lo precisará informar explicitamente o número da versão ao executar `go get`. Isso acontece porque, ao procurar o módulo solicitado, o comando `go` dá preferência, por padrão, a lançamentos oficiais em relação a versões preliminares. Por isso, para obter um pré-lançamento, é preciso indicá-lo explicitamente, como neste exemplo.

```shell
go get example.com/theirmodule@v1.2.3-alpha
```

<!-- fala: Execute go get com o caminho example ponto com, barra, theirmodule e acrescente arroba v um ponto dois ponto três, hífen, alpha. Assim, você solicita especificamente a versão alpha. -->

Para publicar uma versão preliminar, marque o código do módulo no repositório com uma tag que inclua o identificador de pré-lançamento. Saiba mais em [Como publicar um módulo](https://go.dev/doc/modules/publishing).

<a name="first-unstable"></a>
## Como publicar a primeira versão instável

Assim como acontece com um pré-lançamento, você pode publicar versões oficiais que ainda não garantem estabilidade nem compatibilidade com versões anteriores, mas que dão aos usuários a oportunidade de experimentar o módulo e dar feedback.

As versões instáveis têm números na série v0.x.x. Uma versão v0 não oferece garantias de estabilidade nem de compatibilidade com as anteriores. Em compensação, ela dá a você a oportunidade de receber feedback e aprimorar a API antes de assumir compromissos de estabilidade com a v1 e as versões seguintes. Saiba mais em [Como numerar as versões de um módulo](https://go.dev/doc/modules/version-numbers).

Como nas outras versões publicadas, você pode aumentar os componentes minor e patch da versão v0 à medida que faz alterações para chegar à versão estável v1. Por exemplo, depois da v0.0.0, pode lançar uma v0.0.1 com o primeiro conjunto de correções de bugs.

Veja um exemplo de número de versão.

```text
v0.1.3
```

<!-- fala: A versão v zero ponto um ponto três ainda está na série zero. O componente minor vale um e o patch vale três. -->

Para publicar uma versão instável, marque o código do módulo no repositório com uma tag que informe um número de versão v0. Saiba mais em [Como publicar um módulo](https://go.dev/doc/modules/publishing).

<a name="first-stable"></a>
## Como publicar a primeira versão estável

A primeira versão estável terá um número v1.x.x. Ela vem depois dos pré-lançamentos e das versões v0, período em que você recebeu feedback, corrigiu bugs e estabilizou o módulo para os usuários.

Com uma versão v1, você assume os seguintes compromissos com quem usa seu módulo.

* Os desenvolvedores podem atualizar para as versões minor e patch seguintes da mesma série major sem quebrar o próprio código.
* Você não fará novas mudanças na API pública do módulo que quebrem a compatibilidade com versões anteriores. Isso inclui as assinaturas de funções e métodos.
* Você não removerá nenhum tipo exportado, pois isso quebraria a compatibilidade.
* As mudanças futuras na API, como a inclusão de um campo em uma struct, serão compatíveis com as versões anteriores e entrarão em uma nova versão minor.
* As correções de bugs, como uma correção de segurança, sairão em uma versão patch ou como parte de uma versão minor.

> **Observação.** Embora a primeira versão major possa ser uma v0, uma versão v0 não indica garantias de estabilidade ou de compatibilidade com as anteriores. Assim, ao passar de v0 para v1, você não precisa se preocupar em manter a compatibilidade com a v0, pois ela ainda não era considerada estável.

Para saber mais sobre números de versão, consulte [Como numerar as versões de um módulo](https://go.dev/doc/modules/version-numbers).

Veja um exemplo de número de versão estável.

```text
v1.0.0
```

<!-- fala: A versão v um ponto zero ponto zero marca a chegada à primeira série estável do módulo. -->

Para publicar a primeira versão estável, marque o código do módulo no repositório com uma tag que informe um número de versão v1. Saiba mais em [Como publicar um módulo](https://go.dev/doc/modules/publishing).

<a name="bug-fixes"></a>
## Como publicar correções de bugs

Você pode publicar uma versão com mudanças limitadas a correções de bugs. É o que chamamos de versão patch.

Uma _versão patch_ inclui apenas alterações pequenas. Em especial, não inclui mudanças na API pública do módulo. Quem usa o módulo pode atualizar para essa versão com segurança, sem precisar mudar o próprio código.

> **Observação.** Ao lançar um patch, procure limitar as atualizações das dependências transitivas do próprio módulo a versões patch. Caso contrário, quem atualizar seu módulo para o novo patch poderá acabar recebendo, sem querer, uma alteração mais abrangente em uma dependência transitiva que também usa.

Um lançamento patch aumenta o componente patch do número de versão do módulo. Saiba mais em [Como numerar as versões de um módulo](https://go.dev/doc/modules/version-numbers).

No exemplo a seguir, v1.0.1 é uma versão patch.

A versão anterior era `v1.0.0`.

A nova versão é `v1.0.1`.

Para publicar um patch, marque o código do módulo no repositório com uma tag que aumente o número do patch. Saiba mais em [Como publicar um módulo](https://go.dev/doc/modules/publishing).

<a name="non-breaking"></a>
## Como publicar mudanças compatíveis na API

Você pode fazer mudanças na API pública do módulo que preservem a compatibilidade e publicá-las em uma versão _minor_.

Uma versão dessas muda a API sem quebrar o código que a utiliza. Pode incluir alterações nas dependências do próprio módulo ou a adição de funções, métodos, campos de structs ou tipos. Mesmo com essas mudanças, esse tipo de lançamento garante compatibilidade com versões anteriores e estabilidade para o código existente que chama funções do módulo.

Um lançamento minor aumenta o componente minor do número de versão do módulo. Saiba mais em [Como numerar as versões de um módulo](https://go.dev/doc/modules/version-numbers).

No exemplo a seguir, v1.1.0 é uma versão minor.

A versão anterior era `v1.0.1`.

A nova versão é `v1.1.0`.

Para publicar uma versão minor, marque o código do módulo no repositório com uma tag que aumente o número da versão minor. Saiba mais em [Como publicar um módulo](https://go.dev/doc/modules/publishing).

<a name="breaking"></a>
## Como publicar mudanças incompatíveis na API

Para publicar uma versão que quebra a compatibilidade com versões anteriores, faça um lançamento de versão _major_.

Uma nova versão major não garante compatibilidade com as anteriores. Em geral, isso acontece porque ela inclui mudanças na API pública do módulo que quebrariam o código escrito para as versões anteriores.

Como essa atualização pode ter um impacto significativo no código que depende do módulo, evite mudar a versão major sempre que puder. Para saber mais sobre esse tipo de atualização, consulte [Como desenvolver uma nova versão major](https://go.dev/doc/modules/major-version).

Para conhecer estratégias que ajudam a evitar mudanças incompatíveis, leia o artigo [Como manter a compatibilidade dos seus módulos](https://go.dev/blog/module-compatibility) no blog do Go.

Na publicação dos outros tipos de versão, o trabalho consiste basicamente em marcar o código do módulo com uma tag que contenha o número da versão. Para atualizar a versão major, são necessárias mais etapas.

1. Antes de começar o desenvolvimento da nova versão major, reserve um espaço no repositório para o código-fonte da nova versão.

   Uma maneira de fazer isso é criar uma branch específica para essa versão major e para as versões minor e patch que vierem depois dela. Saiba mais em [Como gerenciar o código-fonte de um módulo](https://go.dev/doc/modules/managing-source).

2. No arquivo `go.mod`, altere o caminho do módulo para acrescentar o novo número da versão major ao fim, como no exemplo a seguir.

   ```text
   example.com/mymodule/v2
   ```

   <!-- fala: O novo caminho é example ponto com, barra, mymodule, barra, v dois. A versão major dois agora faz parte do caminho. -->

   Como o caminho identifica o módulo, essa alteração cria, na prática, um módulo novo. Ela também muda o caminho dos pacotes e evita que alguém importe sem querer uma versão que quebre seu código. Quem quiser atualizar precisará substituir explicitamente cada ocorrência do caminho antigo pelo novo.

3. No seu código, altere todos os caminhos usados ao importar pacotes do módulo que está atualizando. Isso inclui as importações entre pacotes do próprio módulo. Essa mudança é necessária porque o caminho do módulo mudou.

4. Como em qualquer lançamento, publique versões preliminares para receber feedback e relatos de bugs antes do lançamento oficial.

5. Publique a nova versão major marcando o código do módulo no repositório com uma tag que aumente o número da versão major, por exemplo, de v1.5.2 para v2.0.0.

   Saiba mais em [Como publicar um módulo](https://go.dev/doc/modules/publishing).
