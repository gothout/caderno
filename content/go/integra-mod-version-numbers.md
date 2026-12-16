Quem desenvolve um módulo usa cada parte do número de versão para indicar a estabilidade e a compatibilidade com versões anteriores. A cada lançamento, o número da nova versão reflete a natureza das mudanças feitas no módulo desde a versão anterior.

Ao desenvolver código que usa módulos externos, você pode consultar os números de versão para avaliar a estabilidade de um módulo antes de atualizá-lo. Ao criar seus próprios módulos, você usa esses números para comunicar a outros desenvolvedores as garantias de estabilidade e compatibilidade.

Aqui, vamos ver o que significam os números de versão dos módulos.

**Veja também**

* Se seu código usa pacotes externos, você pode gerenciar essas dependências com as ferramentas do Go. Saiba mais em [Como gerenciar dependências](https://go.dev/doc/modules/managing-dependencies).
* Se você desenvolve módulos para outras pessoas, atribui um número de versão ao publicar o módulo, marcando-o com uma tag no repositório. Saiba mais em [Como publicar um módulo](https://go.dev/doc/modules/publishing).

Ao lançar um módulo, você o publica com um número de versão que segue o modelo de versionamento semântico, como mostra a ilustração.

![A versão semântica v1.4.0-beta.2 tem major 1, minor 4, patch 0 e o identificador de pré-lançamento beta 2.](./biblioteca/go/images/version-number.png)

A tabela mostra como as partes do número de versão indicam a estabilidade do módulo e a compatibilidade com versões anteriores.

| Estágio da versão | Exemplo | O que indica para quem desenvolve |
| --- | --- | --- |
| [Em desenvolvimento](https://go.dev/doc/modules/version-numbers#in-development) | Pseudo-versão automática ou v**0**.x.x | O módulo ainda está **em desenvolvimento e instável**. A versão não oferece garantias de estabilidade ou de compatibilidade com versões anteriores. |
| [Versão major](https://go.dev/doc/modules/version-numbers#major) | v**1**.x.x | **Mudanças na API pública incompatíveis com versões anteriores.** Não há garantia de compatibilidade com as versões major anteriores. |
| [Versão minor](https://go.dev/doc/modules/version-numbers#minor) | vx.**4**.x | **Mudanças na API pública compatíveis com versões anteriores.** Há garantia de estabilidade e de compatibilidade. |
| [Versão patch](https://go.dev/doc/modules/version-numbers#patch) | vx.x.**1** | **Mudanças que não afetam a API pública do módulo** nem suas dependências. Há garantia de estabilidade e de compatibilidade com versões anteriores. |
| [Pré-lançamento](https://go.dev/doc/modules/version-numbers#pre-release) | vx.x.x-**beta.2** | Um **marco de pré-lançamento, como uma versão alpha ou beta**. Não há garantia de estabilidade. |

<a name="in-development"></a>
## Em desenvolvimento

Indica que o módulo ainda está em desenvolvimento e é **instável**. A versão não oferece garantias de compatibilidade com versões anteriores nem de estabilidade.

O número de versão pode assumir uma das formas a seguir.

**Número de pseudo-versão**

> v0.0.0-20170915032832-14c0d48ead0c

**Número v0**

> v0.x.x

<a name="pseudo"></a>
### Número de pseudo-versão

Quando o módulo ainda não tem uma tag no repositório, as ferramentas do Go geram um número de pseudo-versão para usar no arquivo `go.mod` do código que chama funções desse módulo.

> **Observação.** Como boa prática, sempre deixe as ferramentas do Go gerarem a pseudo-versão. Evite criar uma por conta própria.

As pseudo-versões são úteis quando alguém que usa as funções do módulo precisa desenvolver com base em um commit que ainda não recebeu uma tag de versão semântica.

O número de uma pseudo-versão tem três partes separadas por hífens, como mostra o formato a seguir.

#### Sintaxe

_baseVersionPrefix_-_timestamp_-_revisionIdentifier_

#### Partes

* **baseVersionPrefix** (`vX.0.0` ou `vX.Y.Z-0`) é um valor derivado de uma tag de versão semântica anterior à revisão ou de `vX.0.0` se não houver uma tag assim.
* **timestamp** (`yymmddhhmmss`) indica a data e a hora de criação da revisão em UTC. No Git, vale a data e a hora do commit, que podem ser diferentes das registradas para a autoria.
* **revisionIdentifier** (`abcdefabcdef`) é um prefixo de 12 caracteres do hash do commit ou, no Subversion, um número de revisão preenchido com zeros à esquerda.

> **Nota do Caderno.** O guia original abrevia o ano como `yy` na descrição acima. No valor gerado pela ferramenta, o ano ocupa quatro dígitos, como o `2017` do exemplo.

<a name="v0"></a>
### Número v0

Um módulo publicado com um número v0 tem uma versão semântica formal com os componentes major, minor e patch e, opcionalmente, um identificador de pré-lançamento.

Embora seja possível usar uma versão v0 em produção, ela não oferece garantias de estabilidade nem de compatibilidade com versões anteriores. Além disso, a v1 e as versões seguintes podem quebrar a compatibilidade com código que usa versões v0. Por isso, até o lançamento da v1, cabe a quem usa as funções de um módulo v0 adaptar seu código às mudanças incompatíveis.

<a name="pre-release"></a>
## Pré-lançamento

Indica um marco de pré-lançamento, como uma versão alpha ou beta. Essa versão não oferece garantia de estabilidade.

#### Exemplo

```text
vx.x.x-beta.2
```

<!-- fala: A versão tem o prefixo v e os três números separados por pontos. Depois vem um hífen, a palavra beta, um ponto e o número dois, indicando a segunda versão beta. -->

Quem desenvolve o módulo pode usar um identificador de pré-lançamento com qualquer combinação de major, minor e patch. Basta acrescentar um hífen e o identificador ao fim do número.

<a name="minor"></a>
## Versão minor

Indica mudanças na API pública do módulo que mantêm a compatibilidade com versões anteriores. Essa versão garante compatibilidade e estabilidade.

#### Exemplo

```text
vx.4.x
```

<!-- fala: No formato v x ponto quatro ponto x, o quatro ocupa a posição do meio. É o número da versão minor. -->

Essa versão modifica a API pública sem quebrar o código que a utiliza. Pode incluir mudanças nas dependências do próprio módulo ou a adição de funções, métodos, campos de structs ou tipos.

Em outras palavras, a versão pode trazer melhorias por meio de novas funções que outros desenvolvedores queiram aproveitar. Quem usa uma versão minor anterior não precisa alterar o próprio código se não quiser usar as novidades.

<a name="patch"></a>
## Versão patch

Indica mudanças que não afetam a API pública do módulo nem suas dependências. Essa versão garante compatibilidade com versões anteriores e estabilidade.

#### Exemplo

```text
vx.x.1
```

<!-- fala: No formato v x ponto x ponto um, o número um ocupa a última posição. É o número do patch. -->

Uma atualização que aumenta esse número se destina apenas a pequenas mudanças, como correções de bugs. Quem usa o módulo pode atualizar para essa versão com segurança, sem precisar mudar o próprio código.

<a name="major"></a>
## Versão major

Indica mudanças na API pública do módulo que quebram a compatibilidade com versões anteriores. Não há garantia de compatibilidade com as versões major anteriores.

#### Exemplo

`v1.x.x`

Um número de versão a partir de v1 indica que o módulo está estável para uso, com exceção das versões de pré-lançamento.

Lembre-se de que as versões v0 não oferecem garantias de estabilidade nem de compatibilidade. Por isso, quem atualiza um módulo de v0 para v1 é responsável por adaptar o código às mudanças incompatíveis.

Quem desenvolve o módulo só deve aumentar o número da versão major além de v1 quando for necessário. Uma mudança dessas exige um esforço significativo de quem usa as funções do módulo. Além das mudanças incompatíveis na API pública, é preciso atualizar os caminhos dos pacotes em todos os pontos em que o código importa pacotes desse módulo.

Ao atualizar a versão major para um número maior que v1, o caminho do módulo também muda. Ele passa a ter o número da versão major como sufixo, como neste exemplo.

```text
module example.com/mymodule/v2 v2.0.0
```

<!-- fala: O exemplo associa o caminho example ponto com, barra, mymodule, barra, v dois à versão v dois ponto zero ponto zero. O trecho barra v dois passa a fazer parte do caminho do módulo. -->

> **Nota do Caderno.** A linha acima reproduz o exemplo original com o caminho e a versão lado a lado. Ao escrever a diretiva no seu próprio `go.mod`, use apenas `module example.com/mymodule/v2`. O número completo, `v2.0.0`, vai na tag de lançamento ou na diretiva `require` de quem usa o módulo.

Uma atualização de versão major cria um novo módulo, com histórico separado do histórico da versão anterior. Se você desenvolve módulos para publicar e disponibilizar a outras pessoas, consulte a seção “Como publicar mudanças incompatíveis na API” no [fluxo de lançamento e versionamento de módulos](https://go.dev/doc/modules/release-workflow).

Para saber mais sobre a diretiva `module`, consulte a [referência de go.mod](https://go.dev/doc/modules/gomod-ref).
