Uma versão como `v1.3.0` precisa apontar para um estado específico do código. O **VCS**, ou Version Control System, guarda esse histórico. Git é um exemplo de VCS. Um **commit** representa uma revisão e uma **tag** pode dar a ela o nome de uma versão.

## Localização do repositório

O início do caminho do módulo pode corresponder diretamente a um serviço conhecido. Para outros domínios, a ferramenta consulta metadados de descoberta. A referência usa este exemplo para `golang.org/x/mod`.

```text
<meta name="go-import" content="golang.org/x/mod git https://go.googlesource.com/mod">
```

A primeira parte identifica o prefixo do import. A segunda informa que o sistema é Git. A última aponta para o repositório correspondente. Um subdiretório também pode ser indicado de acordo com o protocolo e a versão das ferramentas.

## Da tag para o módulo

Um repositório pode conter vários módulos. Quando o `go.mod` fica na raiz, uma tag costuma ter a forma `v1.2.0`. Se o módulo começa em uma pasta `ferramentas`, a tag correspondente pode ser `ferramentas/v1.2.0`. Para versões principais a partir de dois, confira o sufixo do caminho e a organização da pasta antes de marcar a versão.

Uma branch se move com novos commits. Ao receber uma branch ou revisão, Go procura uma versão apropriada ou gera uma pseudo-version que identifica o estado escolhido. A tag publicada deve continuar apontando para o mesmo código, pois consumidores já podem ter guardado seu checksum.

## Licença e ferramentas permitidas

Se um módulo estiver em uma subpasta sem o próprio arquivo `LICENSE`, a ferramenta pode incluir no pacote distribuído a licença da raiz do repositório, conforme as regras de distribuição. Confira o conteúdo efetivamente publicado e as licenças da biblioteca.

A variável `GOVCS` limita quais sistemas de controle de versão podem ser usados para certos padrões de caminho. Ela se aplica à busca pelo VCS. Um proxy de módulos usa seu próprio protocolo.

## Exercício

Um módulo continua funcionando no computador da autora e falha ao baixar uma tag nova. Que dados comparar? Confira o caminho declarado em `module`, a pasta que contém o `go.mod`, o prefixo da tag, a versão principal e se o commit correspondente chegou ao remoto. Um workspace local pode esconder o problema.

## Arquivos ZIP de módulos

Uma biblioteca baixada pelo Go chega como um arquivo ZIP com estrutura padronizada. Isso permite que clientes diferentes recebam a mesma versão e a extraiam sem depender do sistema operacional de quem publicou.

### O caminho dentro do ZIP

Cada arquivo começa pelo caminho do módulo, seguido de `@`, da versão e de uma barra. Para `example.com/livros` na versão `v1.2.0`, o arquivo `livro.go` aparece como `example.com/livros@v1.2.0/livro.go`.

O pacote distribuído não é uma cópia de todo o histórico Git. O módulo exclui arquivos que pertencem a módulos aninhados e segue regras próprias para diretórios de dependências, links simbólicos e entradas especiais.

### Portabilidade e tamanho

A distribuição precisa funcionar em sistemas que podem tratar letras maiúsculas e minúsculas como equivalentes. Evite manter arquivos que diferem apenas dessa maneira. Os caminhos devem ser válidos, sem nomes reservados incompatíveis com as regras de distribuição.

O formato estabelece limite de 500 MiB tanto para o arquivo compactado quanto para o total descompactado. Os arquivos `go.mod` e `LICENSE` têm limites individuais de 16 MiB. Vídeos, modelos e grandes coleções de dados costumam ficar melhor em um serviço separado.

### Verificação

```bash
go mod download -json golang.org/x/mod@v0.2.0
```

O exemplo consulta uma versão histórica usada na referência. A saída informa o caminho do ZIP, a pasta extraída e somas associadas. Use os dados como material de observação. Para um projeto novo, escolha uma dependência atual e adequada ao seu contexto.

### Exercício

Se um projeto contém um módulo de 30 MiB e uma coleção de vídeos de 800 MiB na mesma árvore distribuída, compactá-los bastante resolve o problema? Não. O limite também vale para o conteúdo extraído. Separe os vídeos do módulo e mantenha o código necessário para encontrá-los.
