Abra o arquivo `go.mod` do seu projeto. Ele informa como o projeto se chama, qual versão de Go precisa usar e quais dependências entram na resolução. Veja um exemplo deliberadamente fictício do manual.

```text
module example.com/my/thing

go 1.23.0

require example.com/other/thing v1.0.2
require example.com/new/thing/v2 v2.3.4
exclude example.com/old/thing v1.2.3
replace example.com/bad/thing v1.4.5 => example.com/good/thing v1.4.5
retract [v1.9.0, v1.9.5]
```

## Identidade e versão de Go

`module` declara o caminho usado nos imports. `go` estabelece a versão mínima exigida e participa da escolha das regras de linguagem. Desde o Go 1.21, essa versão mínima é obrigatória. A diretiva `toolchain` pode sugerir uma versão específica das ferramentas para trabalhar no projeto principal.

`godebug` ajusta comportamentos de compatibilidade de programas principais e testes. Antes de usá-la, confira qual versão introduziu a mudança. Um comentário iniciado por `Deprecated:` junto à diretiva `module` comunica que o módulo está descontinuado.

## Dependências e ferramentas

`require` registra uma versão mínima de um módulo. Várias exigências podem ser reunidas entre parênteses.

```text
require (
    example.com/new/thing/v2 v2.3.4
    example.com/old/thing v1.2.3
)
```

A anotação `// indirect` identifica uma dependência que chegou sem um import direto do módulo principal, conforme a organização das dependências desse projeto. Não apague uma linha apenas porque ela parece indireta. O comando `go mod tidy` calcula o que deve permanecer.

`tool` registra um executável de apoio usado pelo projeto. Desde Go 1.24, `go get -tool` pode adicioná-lo e `go tool` pode executá-lo. A partir do Go 1.25, `ignore` permite excluir diretórios da correspondência de padrões de pacotes. Um caminho iniciado por `./` vale a partir da raiz do módulo.

## Replace, exclude e retract

`replace` faz o módulo principal usar outro conteúdo no lugar de uma origem. É útil ao testar uma alteração local. A substituição só passa a ser usada quando o módulo entra nas dependências.

```text
require example.com/calendario v0.0.0
replace example.com/calendario => ../calendario
```

`exclude` retira uma versão específica da seleção do projeto principal. Já `retract` é uma declaração do autor sobre versões do próprio módulo que ele recomenda evitar. Uma versão retirada ainda pode ser necessária para reproduzir uma compilação antiga. O manual mostra como anotar uma retirada.

```text
retract (
    v1.0.0 // Published accidentally.
    v1.0.1 // Contains retractions only.
)
```

## Como editar com segurança

As instruções são organizadas por linhas. Strings com espaços ou caracteres especiais precisam de aspas adequadas. Prefira `go mod edit` para alterações estruturais. Depois, execute `go mod tidy -diff` com uma versão atual de Go para visualizar os ajustes calculados. Confira as mudanças em `go.mod` e `go.sum` antes de registrá-las no Git.

## Teste de revisão

Um `replace` no módulo de uma biblioteca será aplicado automaticamente a todo projeto que importar essa biblioteca? Não. O consumidor usa as regras do próprio módulo principal e do workspace ativo. Verifique o projeto também fora do ambiente local.
