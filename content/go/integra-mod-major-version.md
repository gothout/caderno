É preciso passar para uma nova versão major quando as alterações previstas para a próxima versão não permitem garantir a compatibilidade com versões anteriores para quem usa o módulo. Um exemplo é modificar a API pública do módulo de uma maneira que quebre o código cliente escrito para as versões anteriores.

> **Observação.** Cada tipo de lançamento, seja major, minor, patch ou pré-lançamento, tem um significado diferente para quem usa o módulo. Essas diferenças indicam o nível de risco que uma versão representa para o código dos usuários. Portanto, ao preparar um lançamento, confira se o número da versão reflete com precisão a natureza das mudanças feitas desde a versão anterior. Para saber mais, consulte [Como numerar as versões de um módulo](https://go.dev/doc/modules/version-numbers).

**Veja também**

* Para uma visão geral do desenvolvimento de módulos, consulte [Como desenvolver e publicar módulos](https://go.dev/doc/modules/developing).
* Para conhecer o processo do início ao fim, consulte o [fluxo de lançamento e versionamento de módulos](https://go.dev/doc/modules/release-workflow).

<a name="considerations"></a>
## O que considerar antes de atualizar a versão major

Só passe para uma nova versão major quando for absolutamente necessário. Essa mudança exige bastante trabalho tanto de você quanto de quem usa o módulo. Ao considerar uma atualização dessas, leve os seguintes pontos em conta.

* Explique com clareza aos usuários o que o lançamento da nova versão major significa para o suporte às versões major anteriores.

  As versões anteriores estão obsoletas? Continuam com o mesmo suporte? Você vai manter as versões anteriores, inclusive com correções de bugs?

* Prepare-se para assumir a manutenção de duas versões, a anterior e a nova. Por exemplo, ao corrigir um bug em uma delas, muitas vezes você precisará adaptar a correção para a outra.

* Lembre-se de que, do ponto de vista do gerenciamento de dependências, uma nova versão major é um módulo novo. Depois do lançamento, os usuários precisarão adaptar o código para usar o novo módulo. Uma atualização simples não será suficiente.

  Isso acontece porque a nova versão major tem um caminho de módulo diferente do da anterior. Por exemplo, para um módulo cujo caminho é `example.com/mymodule`, o caminho na v2 seria `example.com/mymodule/v2`.

* Ao desenvolver uma nova versão major, atualize os caminhos de importação em todos os lugares em que o código importar pacotes do novo módulo. Quem usa o módulo e quiser passar para a nova versão major também terá que atualizar seus caminhos de importação.

<a name="branching"></a>
## Como criar uma branch para uma versão major

Ao se preparar para desenvolver uma nova versão major, a abordagem mais simples para organizar o código-fonte é criar uma branch no repositório a partir da versão mais recente da série major anterior.

Por exemplo, no terminal, você pode entrar no diretório raiz do módulo e criar ali uma branch chamada `v2`.

```shell
$ cd mymodule
$ git checkout -b v2
Switched to a new branch "v2"
```

<!-- fala: Com cd mymodule, entre no diretório do módulo. Depois, execute git checkout com a opção menos b e o nome v dois. O Git confirma que criou a nova branch v dois e já mudou para ela. -->

![Repositório com uma nova branch v2 criada a partir de master.](./biblioteca/go/images/v2-branch-module.png)

Com o código na nova branch, você precisará fazer as seguintes alterações para a nova versão.

* No arquivo `go.mod` da nova versão, acrescente o novo número da versão major ao fim do caminho do módulo, como no exemplo.
  * Versão existente — `example.com/mymodule`
  * Nova versão — `example.com/mymodule/v2`

* No código Go, atualize todos os caminhos em que você importa pacotes do módulo. Acrescente o número da versão major ao fim da parte do caminho que identifica o módulo.
  * Importação antiga — `import "example.com/mymodule/package1"`
  * Nova importação — `import "example.com/mymodule/v2/package1"`

Para conhecer as etapas de publicação, consulte [Como publicar um módulo](https://go.dev/doc/modules/publishing).
