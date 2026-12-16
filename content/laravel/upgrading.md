<a name="introduction"></a>
## O que conferir antes de atualizar

A linha anterior à versão 1.0 do Laravel Go está em beta. Uma atualização pode mudar APIs, valores padrão e configuração. Registre a versão inicial, confirme que os testes passam no ponto de partida e trabalhe sobre alterações que seja possível revisar separadamente. O projeto inicial inclui uma skill de atualização e o módulo traz a documentação do destino.

<a name="how-upgrades-work"></a>
## Como as duas peças trabalham juntas

O arquivo `docs/upgrade.md` do módulo `go.laravel.com` reúne mudanças por versão, termos que permitem localizar usos antigos e exemplos de migração. A skill `.agents/skills/upgrading-laravel-go/SKILL.md` organiza o procedimento, da edição de `go.mod` à verificação final.

Para sair de v0.2.0 e chegar à v0.4.0, aplique primeiro o trecho de v0.3.0 e depois o de v0.4.0. A regra é considerar as versões posteriores à inicial até incluir o destino. Consulte o [guia de mudanças por versão](https://github.com/laravel/go-framework/blob/v0.4.0/docs/upgrade.md) junto ao arquivo que chegou com o módulo escolhido.

<a name="running-an-upgrade"></a>
## Executar uma atualização

Projetos recentes incluem a skill em `AGENTS.md`. Para usá-la com um agente de programação, o exemplo do projeto pede a versão mais recente. Para reproduzir este capítulo, indique explicitamente a v0.4.0.

```text
Upgrade Laravel to the latest version.
```

Confira o procedimento mesmo quando o trabalho for automatizado.

1. Anote a versão atual de `go.laravel.com` em `go.mod`.

2. Atualize o módulo para o destino escolhido e rode `go mod tidy`. Revise as dependências que mudaram.

3. Localize a pasta `docs/` do novo módulo e leia o guia de atualização inteiro.

4. Procure no código cada assinatura alterada entre as versões. Adapte os usos encontrados e revise exemplos antigos nas skills locais.

5. Formate o código com `gofmt`, execute `go vet ./...` e `go test ./...` e confira as rotas com `go run . route:list`. Anote também mudanças de comportamento e valores de `.env` a conferir no ambiente de publicação.

<a name="adding-the-upgrade-skill-to-an-existing-application"></a>
## Adicionar a skill em um projeto antigo

Se o projeto é anterior à inclusão dessa skill, o texto abaixo mostra o pedido de instalação e atualização proposto pelo projeto original. Ele baixa as instruções do starter kit, registra a referência em `AGENTS.md` e solicita a atualização. Leia o arquivo obtido antes de aplicá-lo e ajuste o destino caso precise de uma versão específica.

```text
Download https://raw.githubusercontent.com/laravel/go/0.x/.agents/skills/upgrading-laravel-go/SKILL.md into .agents/skills/upgrading-laravel-go/SKILL.md, list `upgrading-laravel-go` under the Skills section of AGENTS.md if it isn't already there, and then follow that skill to upgrade this application to the latest release of go.laravel.com.
```

Guarde a skill revisada junto das instruções do repositório. Nas próximas atualizações, confira se ainda corresponde ao fluxo adotado pela equipe. Um bom teste final é executar uma jornada completa que use uma das APIs alteradas, além de conferir se o projeto compila.
