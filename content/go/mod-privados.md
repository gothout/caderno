O nome de um módulo interno pode revelar o nome de um produto ou cliente. Antes de pedir ao comando Go que busque esse módulo, descubra quais serviços receberão a consulta.

## Acesso direto e proxy interno

`GOPRIVATE` indica padrões de caminhos considerados privados. Na configuração padrão, esses padrões também orientam quais consultas evitam proxies públicos e o banco público de checksums.

```text
GOPRIVATE=corp.example.com
```

O domínio acima é fictício. Em um ambiente real, use os padrões confirmados pela equipe. `GONOPROXY` configura exceções de uso do proxy. `GONOSUMDB` configura exceções de consulta ao serviço de checksums. Uma configuração explícita pode substituir o comportamento herdado de `GOPRIVATE`.

Uma organização pode concentrar todos os módulos em um proxy interno, servir apenas os privados ou permitir acesso direto ao repositório. Se o proxy interno for obrigatório inclusive para módulos privados, configurar uma exceção de proxy indiscriminada pode impedir o acesso.

## Credenciais e privacidade

Mantenha credenciais fora de `go.mod`, `go.work`, URLs registradas no código e capturas de tela. Use os mecanismos de autenticação aprovados para o serviço e o VCS. O comando Go também aceita configurações de `GOAUTH` para determinados acessos HTTPS.

Verifique os padrões antes da primeira consulta. Se um servidor interno responder que um caminho não existe, a ordem e o separador de `GOPROXY` podem permitir uma tentativa em outro destino.

## Module cache

O **module cache** é a pasta compartilhada em que Go mantém metadados, arquivos compactados e código extraído. Descubra o caminho com `go env GOMODCACHE`. Arquivos de uma dependência podem reaparecer em vários projetos sem novo download.

Para testar uma alteração, crie um checkout separado e use um workspace ou `replace`. Modificar diretamente o cache compromete a reprodução do build e pode gerar diferenças na verificação.

## Exercício com solução

Um colega consegue acessar a biblioteca pelo Git, mas `go get` não funciona. Verifique separadamente o caminho do módulo, a rota escolhida em `GOPROXY`, os padrões privados e a autenticação disponível ao comando. O sucesso no Git não garante que uma consulta enviada a um proxy diferente usará a mesma credencial.
