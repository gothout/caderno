Aqui você vai aprender a compilar e executar o Go a partir do código-fonte. Para usar um instalador, siga [Download e instalação](https://go.dev/doc/install).

<a name="introduction"></a>
## Introdução

O Go é um projeto de código aberto distribuído sob uma [licença do tipo BSD](https://go.dev/LICENSE). Este documento mostra como obter o código-fonte, compilá-lo na sua máquina e executá-lo.

Para a maioria das pessoas, instalar os pacotes binários já compilados, como em [Download e instalação](https://go.dev/doc/install), é bem mais simples e suficiente. Se você quiser ajudar a desenvolver o que vai entrar nesses pacotes, continue a leitura.

Há duas toolchains oficiais do compilador Go. Uma *toolchain* é o conjunto de ferramentas usado na compilação. Este documento trata do compilador `gc` e de suas ferramentas. Para trabalhar no `gccgo`, um compilador mais tradicional que usa o backend do GCC, consulte [Configuração e uso do gccgo](https://go.dev/doc/install/gccgo).

Os compiladores Go oferecem suporte aos seguintes conjuntos de instruções.

- `amd64` e `386` correspondem ao `x86` de 64 e 32 bits.

- `arm64` e `arm` correspondem ao `ARM` de 64 bits, também chamado de `AArch64`, e de 32 bits.

- `loong64` usa o conjunto de instruções LoongArch de 64 bits.

- `mips64`, `mips64le`, `mips` e `mipsle` cobrem as versões de 64 e 32 bits de `MIPS`, com ordenação de bytes big-endian e little-endian.

- `ppc64` e `ppc64le` correspondem ao PowerPC de 64 bits, nas ordens big-endian e little-endian.

- `riscv64` corresponde ao RISC-V de 64 bits.

- `s390x` corresponde à z/Architecture da IBM.

- `wasm` corresponde ao [WebAssembly](https://webassembly.org).

Os compiladores podem gerar programas para AIX, Android, DragonFly BSD, FreeBSD, Illumos, Linux, macOS e iOS, da família Darwin, NetBSD, OpenBSD, Plan 9, Solaris e Windows. Nem todos esses sistemas dão suporte a todas as arquiteturas.

A wiki mantém uma [lista dos ports considerados de primeira classe](https://go.dev/wiki/PortingPolicy#first-class-ports).

A seção de [variáveis de ambiente](https://go.dev/doc/install/source#environment) mais adiante lista as combinações de destino da página original.

Para consultar os [requisitos gerais do sistema](https://go.dev/wiki/MinimumRequirements), veja a página MinimumRequirements da wiki do Go.

<a name="go14"></a>
## Instale os binários do compilador Go para o bootstrap

A toolchain do Go é escrita em Go. Então você precisa de um compilador Go já instalado para compilá-la. Os scripts que fazem a compilação inicial, chamada de *bootstrap*, procuram o comando `go` no `$PATH`. Se o Go já está instalado e configurado no `$PATH`, você pode começar. Se preferir, aponte `$GOROOT_BOOTSTRAP` para a raiz da instalação de Go que quer usar para construir a nova toolchain. O executável escolhido deve estar em `$GOROOT_BOOTSTRAP/bin/go`.

A versão mínima depende da versão que você quer criar.

- Até o Go 1.4, inclusive, é preciso uma toolchain de C.

- Do Go 1.5 ao 1.19, é preciso um compilador Go 1.4.

- Do Go 1.20 ao 1.21, é preciso um compilador Go 1.17.

- Do Go 1.22 ao 1.23, é preciso um compilador Go 1.20.

- Daí em diante, o Go 1.N exige o compilador Go 1.M. Para obter M, subtraia 2 de N e arredonde para baixo até um número par. Por exemplo, Go 1.24 e 1.25 exigem Go 1.22.

Há quatro maneiras de obter uma toolchain de bootstrap.

- Baixar uma versão binária recente do Go.

- Fazer uma compilação cruzada em outro sistema que já tenha uma instalação funcional do Go.

- Usar o gccgo.

- Compilar a toolchain a partir do Go 1.4, a última versão cujo compilador era escrito em C.

A seguir, veja cada alternativa em detalhe.

<a name="bootstrapFromBinaryRelease"></a>
### Bootstrap a partir de uma distribuição binária

Para usar uma versão binária no bootstrap, acesse a [página de downloads](https://go.dev/dl/) ou use qualquer outra distribuição empacotada do Go que atenda aos requisitos de versão mínima.

<a name="bootstrapFromCrosscompiledSource"></a>
### Bootstrap com compilação cruzada do código-fonte

Para fazer a compilação cruzada de uma toolchain de bootstrap a partir dos fontes, instale o Go em outro sistema e execute [`bootstrap.bash`](https://go.dev/src/bootstrap.bash). Esse caminho é necessário para partir dos fontes em sistemas para os quais o Go 1.4 não gerava executáveis, como `linux/ppc64le`.

Veja um exemplo de chamada.

```console
$ GOOS=linux GOARCH=ppc64 ./bootstrap.bash
```

<!-- fala: O exemplo escolhe Linux como sistema de destino e Power PC de sessenta e quatro bits como arquitetura. Com esses valores, roda o script de bootstrap. -->

O script `bootstrap.bash` faz a compilação cruzada da toolchain para a combinação `GOOS/GOARCH` indicada. A árvore de diretórios gerada fica em `../../go-${GOOS}-${GOARCH}-bootstrap`. Copie essa árvore para uma máquina do tipo escolhido e use o caminho dela como `GOROOT_BOOTSTRAP` para iniciar uma compilação local.

<a name="bootstrapFromGccgo"></a>
### Bootstrap com gccgo

Para usar gccgo no bootstrap, faça `$GOROOT_BOOTSTRAP/bin/go` apontar para a ferramenta `go` que acompanha o gccgo 5. O exemplo da documentação usa o Ubuntu Vivid.

```console
$ sudo apt-get install gccgo-5
$ sudo update-alternatives --set go /usr/bin/go-5
$ GOROOT_BOOTSTRAP=/usr ./make.bash
```

<!-- fala: No exemplo histórico para Ubuntu Vivid, o primeiro comando instala o gccgo cinco. O segundo seleciona a ferramenta go dessa instalação. O terceiro define a raiz de bootstrap como a pasta usr e inicia a compilação. -->

<a name="bootstrapFromSource"></a>
### Bootstrap a partir do código-fonte em C

Para criar a toolchain inicial a partir de código em C, use a branch Git `release-branch.go1.4` ou o arquivo [go1.4-bootstrap-20171003.tar.gz](https://dl.google.com/go/go1.4-bootstrap-20171003.tar.gz). Ele contém os fontes do Go 1.4 e as correções acumuladas para manter as ferramentas funcionando em sistemas operacionais mais novos. Go 1.4 foi a última distribuição com a toolchain escrita em C. Depois de descompactar os fontes do Go 1.4, entre na subpasta `src` com `cd`, defina `CGO_ENABLED=0` no ambiente e execute `make.bash` ou, no Windows, `make.bat`.

Depois de colocar o código do Go 1.4 em `GOROOT_BOOTSTRAP`, mantenha esse clone do Git na branch `release-branch.go1.4`. Em particular, não reaproveite esse clone na etapa “Baixe o repositório” mais adiante. A toolchain de bootstrap do Go 1.4 **precisa conseguir** percorrer corretamente os fontes da versão 1.4 que ela espera encontrar sob a raiz desse repositório.

Go 1.4 não funciona em todos os sistemas em que versões posteriores do Go funcionam. Em particular, ele não dá suporte às versões atuais do macOS. Nesses sistemas, obtenha a toolchain de bootstrap por outro dos métodos descritos.

<a name="git"></a>
## Instale o Git se necessário

O próximo passo exige o Git. Verifique se o comando `git` está disponível antes de continuar.

Se a sua instalação do Git não estiver funcionando ou se ainda faltar instalá-lo, siga as instruções da [página de downloads do Git](https://git-scm.com/downloads).

<a name="ccompiler"></a>
## Instale um compilador C se precisar

Para compilar uma instalação do Go com suporte a [`cgo`](https://go.dev/cmd/cgo), que permite importar bibliotecas C em programas Go, primeiro instale um compilador C, como `gcc` ou `clang`. Use o método de instalação habitual do seu sistema.

Para compilar sem `cgo`, defina a variável de ambiente `CGO_ENABLED=0` antes de executar `all.bash` ou `make.bash`.

<a name="fetch"></a>
## Baixe o repositório

Entre na pasta em que pretende instalar o Go e confira se ainda não existe uma pasta `goroot` dentro dela. Clone o repositório e faça checkout da tag da versão mais recente ou da branch de lançamento. A página usa `go1.22.0` e `release-branch.go1.22` como exemplos de nomes.

```console
$ git clone https://go.googlesource.com/go goroot
$ cd goroot
$ git checkout <tag>
```

<!-- fala: Clone o repositório do Go para a pasta goroot, entre nela e use git checkout com a tag que você escolheu. -->

Substitua `<tag>` pela string que identifica a versão.

O Go será instalado na pasta do checkout. Se ela for `$HOME/goroot`, os executáveis vão para `$HOME/goroot/bin`. Você pode dar qualquer nome à pasta. Atenção a `$HOME/go`, que coincide com a localização padrão de `$GOPATH`. Veja a seção sobre [`GOPATH`](https://go.dev/doc/install/source#gopath) abaixo.

Lembre que, se também tiver optado por compilar os binários de bootstrap a partir do código-fonte, ainda precisa executar outro `git clone` nesta etapa para obter a `<tag>` desejada. O repositório do Go 1.4 tem de ficar separado.

<a name="head"></a>
## Opcionalmente, mude para a branch master

Se você pretende alterar os fontes do Go e [contribuir com o projeto](https://go.dev/doc/contribute.html), saia da tag de lançamento e passe para a branch de desenvolvimento, `master`. Caso contrário, pule esta etapa.

```console
$ git checkout master
```

<!-- fala: O comando git checkout master coloca a cópia local na branch de desenvolvimento. -->

<a name="install"></a>
## Instale o Go

Para compilar a distribuição, execute os comandos abaixo.

```console
$ cd src
$ ./make.bash
```

<!-- fala: Entre na pasta src e execute o script make ponto bash. -->

No Windows, use `make.bat`.

Se tudo correr bem, o processo termina com uma saída parecida com esta.

```text
---
Installed Go for linux/amd64 in /home/you/go.
Installed commands in /home/you/go/bin.
*** You need to add /home/you/go/bin to your $PATH. ***
```

<!-- fala: A mensagem confirma o sistema e a arquitetura da instalação e mostra onde ficaram os comandos. No exemplo, ainda é preciso incluir a pasta bin dessa instalação no caminho de busca do sistema. -->

Os detalhes das últimas linhas refletem o sistema operacional, a arquitetura e a pasta raiz que você usou.

Para ver como controlar a compilação, consulte a seção de [variáveis de ambiente](https://go.dev/doc/install/source#environment). Você também pode executar `all.bash` ou `all.bat` para rodar testes importantes do Go. Isso pode levar mais tempo que só compilar a distribuição.

<a name="testing"></a>
## Teste a instalação

Para conferir se a instalação funcionou, compile um programa simples.

Crie o arquivo `hello.go` com o programa abaixo.

```go
package main

import "fmt"

func main() {
	fmt.Printf("hello, world\n")
}
```

<!-- fala: O programa pertence ao pacote main. Ele importa fmt e, na função principal, usa Printf para escrever a saudação hello world seguida de uma quebra de linha. -->

Depois, execute o arquivo com a ferramenta `go`.

```console
$ go run hello.go
hello, world
```

<!-- fala: No terminal, rode go run hello ponto go. Você deve ver a saudação em inglês, hello world. -->

Se a mensagem `hello, world` aparecer, o Go está instalado corretamente.

<a name="gopath"></a>
## Configure seu ambiente de trabalho

Falta pouco. Só mais alguns ajustes.

[Como escrever código em Go e aprender a configurar e usar as ferramentas](https://go.dev/doc/code.html)

O documento [Como escrever código em Go](https://go.dev/doc/code.html) traz **instruções essenciais de configuração** para usar as ferramentas da linguagem.

<a name="tools"></a>
## Instale ferramentas adicionais

Os fontes de várias ferramentas do Go, incluindo [gopls](https://pkg.go.dev/golang.org/x/tools/gopls), ficam no [repositório golang.org/x/tools](https://golang.org/x/tools). Para instalar uma delas, no caso `gopls`, use este comando.

```console
$ go install golang.org/x/tools/gopls@latest
```

<!-- fala: O comando go install recebe o caminho completo do gopls no repositório de ferramentas. O sufixo arroba latest pede a versão mais recente. -->

<a name="community"></a>
## Recursos da comunidade

Os canais da comunidade na [página de ajuda](https://go.dev/help/) têm pessoas que desenvolvem o Go ativamente e podem ajudar com dificuldades na instalação ou no desenvolvimento. Para acompanhar as mudanças, há outra lista de e-mails, [golang-checkins](https://groups.google.com/group/golang-checkins). Ela recebe uma mensagem com um resumo de cada alteração incorporada ao repositório do Go.

Você pode relatar bugs pelo [rastreador de issues do Go](https://go.dev/issue/new).

<a name="releases"></a>
## Acompanhe os lançamentos

A lista [golang-announce](https://groups.google.com/group/golang-announce) anuncia as novas versões. Cada anúncio informa a tag do lançamento mais recente. `go1.9` é um exemplo de tag.

Para atualizar uma árvore que já existe para a versão mais recente, você pode executar estes comandos.

```console
$ cd go/src
$ git fetch
$ git checkout <tag>
$ ./all.bash
```

<!-- fala: Entre na pasta src da instalação, busque as atualizações com git fetch, selecione a tag da versão e execute o script all ponto bash para compilar e testar. -->

Substitua `<tag>` pela string que identifica a versão.

<a name="environment"></a>
## Variáveis de ambiente opcionais

Variáveis de ambiente permitem personalizar as ferramentas do Go. *Nenhuma é obrigatória para o build*, mas você pode definir algumas para substituir os padrões. Se você as definir ao executar `make.bash`, os valores se tornam os padrões das ferramentas recém-compiladas. Durante o uso das ferramentas, você pode substituir esses valores para uma compilação específica, como explica a [documentação do comando go](https://pkg.go.dev/cmd/go#hdr-Environment_variables).

**`$GOROOT`**

É a raiz da árvore do Go, muitas vezes `$HOME/go1.X`. Seu valor é incorporado à árvore na compilação. O padrão é a pasta que contém o diretório em que `all.bash` foi executado. Em geral só é preciso definir essa variável se quiser alternar entre várias cópias locais do repositório.

**`$GOOS` e `$GOARCH`**

São o sistema operacional e a arquitetura de destino da compilação. O padrão de `$GOOS` vem de `runtime.GOOS` na toolchain de bootstrap. O padrão de `$GOARCH` vem de `$GOHOSTARCH`, descrita adiante.

As opções de `$GOOS` enumeradas no texto da fonte são `android`, `darwin`, `dragonfly`, `freebsd`, `illumos`, `ios`, `js`, `linux`, `netbsd`, `openbsd`, `plan9`, `solaris`, `wasip1` e `windows`.

As opções de `$GOARCH` descritas na página são `amd64`, x86 de 64 bits e o port mais maduro, `386`, x86 de 32 bits, `arm`, ARM de 32 bits, `arm64`, ARM de 64 bits, `ppc64le` e `ppc64`, PowerPC de 64 bits em little-endian e big-endian, `mips64le` e `mips64`, MIPS de 64 bits em little-endian e big-endian, `mipsle` e `mips`, MIPS de 32 bits em little-endian e big-endian, `s390x`, IBM System z de 64 bits em big-endian, e `wasm`, WebAssembly de 32 bits.

A tabela da documentação lista estas combinações válidas de `$GOOS` e `$GOARCH`.

| `$GOOS` | `$GOARCH` |
| --- | --- |
| `aix` | `ppc64` |
| `android` | `386` |
| `android` | `amd64` |
| `android` | `arm` |
| `android` | `arm64` |
| `darwin` | `amd64` |
| `darwin` | `arm64` |
| `dragonfly` | `amd64` |
| `freebsd` | `386` |
| `freebsd` | `amd64` |
| `freebsd` | `arm` |
| `illumos` | `amd64` |
| `ios` | `arm64` |
| `js` | `wasm` |
| `linux` | `386` |
| `linux` | `amd64` |
| `linux` | `arm` |
| `linux` | `arm64` |
| `linux` | `loong64` |
| `linux` | `mips` |
| `linux` | `mipsle` |
| `linux` | `mips64` |
| `linux` | `mips64le` |
| `linux` | `ppc64` |
| `linux` | `ppc64le` |
| `linux` | `riscv64` |
| `linux` | `s390x` |
| `netbsd` | `386` |
| `netbsd` | `amd64` |
| `netbsd` | `arm` |
| `openbsd` | `386` |
| `openbsd` | `amd64` |
| `openbsd` | `arm` |
| `openbsd` | `arm64` |
| `plan9` | `386` |
| `plan9` | `amd64` |
| `plan9` | `arm` |
| `solaris` | `amd64` |
| `wasip1` | `wasm` |
| `windows` | `386` |
| `windows` | `amd64` |
| `windows` | `arm` |
| `windows` | `arm64` |

> **Nota do Caderno.** A lista da própria tabela inclui opções que não aparecem no parágrafo anterior, como `aix`, `loong64` e `riscv64`. Para consultar as combinações disponíveis na sua versão instalada, use `go tool dist list`.

**`$GOHOSTARCH`**

É o nome da arquitetura da máquina em que ocorre a compilação. O padrão é a arquitetura do sistema local.

Os valores válidos são os mesmos de `$GOARCH`, listados acima. O valor escolhido precisa ser compatível com o sistema local. Por exemplo, em uma máquina x86, não defina `$GOHOSTARCH` como `arm`.

**`$GO386`**, só para `386`, com padrão `sse2`.

Controla como o compilador gc implementa os cálculos de ponto flutuante.

- `GO386=softfloat` faz as operações em software. Deve funcionar em chips x86 a partir do Pentium MMX.

- `GO386=sse2` usa SSE2 para ponto flutuante. O desempenho é melhor, mas requer Pentium 4, Opteron, Athlon 64 ou posterior.

**`$GOARM`**, só para `arm`. Ao compilar no processador de destino, o padrão é detectado automaticamente. Fora dele, o cabeçalho da fonte indica 7.

Determina a versão da arquitetura do coprocessador ARM de ponto flutuante que o runtime deve usar. Se a compilação ocorrer no sistema de destino, o valor será detectado automaticamente.

- `GOARM=5` usa ponto flutuante em software quando não há coprocessador VFP na CPU.

- `GOARM=6` usa apenas VFPv1. A lista da fonte o descreve como padrão na compilação cruzada. Em geral corresponde a núcleos ARM11 ou posteriores, com suporte também a VFPv2 e versões mais recentes.

- `GOARM=7` usa VFPv3, geralmente em núcleos Cortex-A.

Em caso de dúvida, deixe a variável sem definir e ajuste se necessário ao executar o binário Go pela primeira vez. A página [GoARM](https://go.dev/wiki/GoArm) da [wiki da comunidade Go](https://go.dev/wiki) traz mais detalhes sobre o suporte a ARM.

> **Nota do Caderno.** A página original menciona 7 no cabeçalho e 6 na lista como padrão da compilação cruzada. Consulte `go help environment` na versão que você vai usar.

**`$GOARM64`**, só para `arm64`, com padrão `v8.0`.

Define a versão da arquitetura ARM64 para a qual compilar. Consulte as opções permitidas na [seção arm64 dos requisitos mínimos da wiki](https://go.dev/wiki/MinimumRequirements#arm64).

**`$GOAMD64`**, só para `amd64`, com padrão `v1`.

Determina o nível de microarquitetura de destino. Os valores válidos são `v1`, o padrão, `v2`, `v3` e `v4`. Consulte a [seção amd64 dos requisitos mínimos da wiki](https://go.dev/wiki/MinimumRequirements#amd64) para saber mais.

**`$GOMIPS`**, só para `mips` e `mipsle`, e **`$GOMIPS64`**, só para `mips64` e `mips64le`.

Determinam se o código deve usar instruções de ponto flutuante. O valor padrão, `hardfloat`, usa essas instruções. Use `softfloat` para fazer as operações em software.

**`$GOPPC64`**, só para `ppc64` e `ppc64le`.

Determina o nível do processador, ou seja, a versão da arquitetura do conjunto de instruções, a ISA, para a qual o compilador gera código. O padrão é `power8`.

- `GOPPC64=power8` gera instruções da ISA v2.07.

- `GOPPC64=power9` gera instruções da ISA v3.00.

**`$GORISCV64`**, só para `riscv64`.

Define o perfil de aplicação em modo usuário do RISC-V para o qual compilar. O padrão é `rva20u64`.

- `GORISCV64=rva20u64` usa só as extensões RISC-V obrigatórias no perfil [RVA20U64](https://github.com/riscv/riscv-profiles/blob/main/src/profiles.adoc#51-rva20u64-profile).

- `GORISCV64=rva22u64` usa só as extensões RISC-V obrigatórias no perfil [RVA22U64](https://github.com/riscv/riscv-profiles/blob/main/src/profiles.adoc#rva22u64-profile).

- `GORISCV64=rva23u64` usa só as extensões RISC-V obrigatórias no perfil [RVA23U64](https://github.com/riscv/riscv-profiles/blob/main/src/rva23-profile.adoc#rva23u64-profile).

**`$GOWASM`**, só para `wasm`.

É uma lista, separada por vírgulas, dos [recursos experimentais de WebAssembly](https://github.com/WebAssembly/proposals) que o binário compilado pode usar. Por padrão, nenhum recurso experimental é usado.

- `GOWASM=satconv` gera [conversões de ponto flutuante para inteiro com saturação, sem trap](https://github.com/WebAssembly/nontrapping-float-to-int-conversions/blob/master/proposals/nontrapping-float-to-int-conversion/Overview.md).

- `GOWASM=signext` gera [operadores de extensão de sinal](https://github.com/WebAssembly/sign-extension-ops/blob/master/proposals/sign-extension-ops/Overview.md).

Lembre que `$GOARCH` e `$GOOS` identificam o ambiente de **destino**. Ele pode ser diferente da máquina em que você está trabalhando. Nesse sentido, é como se a compilação fosse sempre cruzada. Aqui “arquitetura” se refere aos tipos de binário que o ambiente de destino consegue executar. Se uma máquina x86-64 roda um sistema operacional exclusivamente de 32 bits, use `GOARCH` igual a `386`. Um executável `amd64` não rodaria nesse sistema.

Para reforçar, você pode compilar, instalar e desenvolver o código do Go sem definir nenhuma dessas variáveis.
