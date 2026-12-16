Você criou uma biblioteca em `greetings` e uma aplicação em `hello`. Para conferir se consegue refazer o projeto, tente reconstruir a sequência sem consultar os exemplos.

## Refaça o caminho de uma chamada

A função `main` prepara os nomes e chama `Hellos`. A biblioteca percorre a lista e pede uma resposta a `Hello`. Cada nome válido recebe um formato escolhido por `randomFormat`. O resultado é associado ao nome em um map.

Se uma chamada falhar, o erro atravessa as funções até a aplicação. A decisão de encerrar o programa ficou no nível mais externo.

## Onde procurar um problema

| Sintoma | Primeira verificação |
| --- | --- |
| O pacote não foi localizado | Compare o import, a linha `module` e o caminho da diretiva `replace`. |
| Faltou um nome no resultado | Confira se havia uma chave repetida ou um nome vazio. |
| O teste falha só às vezes | Procure uma expectativa que dependa do sorteio. |
| O programa instalado está antigo | Verifique o destino mostrado por `go list` e repita a instalação. |

## Desafio de revisão

Acrescente uma função `HellosOrdenados` que conserve dois resultados mesmo quando o nome se repete. Tente escrever a assinatura antes de consultar o trecho.

```go
func HellosOrdenados(nomes []string) ([]string, error) {
    saida := make([]string, 0, len(nomes))
    for _, nome := range nomes {
        mensagem, err := Hello(nome)
        if err != nil {
            return nil, err
        }
        saida = append(saida, mensagem)
    }
    return saida, nil
}
```

A saída é um slice. `make` reserva espaço suficiente para os nomes sem criar resultados vazios no começo. A ordem das chamadas é a mesma da lista inicial. O tratamento de falha permanece compatível com o contrato de não entregar uma resposta parcial.

## Confirme a aprendizagem

Escreva um teste com dois nomes iguais, outro com uma lista vazia e um terceiro com um nome vazio no meio. Espere, respectivamente, dois resultados, nenhum resultado com sucesso e uma falha sem resultados parciais. Rode `go test ./...` na pasta da biblioteca.

Na próxima aula, você vai organizar pacotes que pertencem ao mesmo módulo e ver quando pode dispensar uma substituição local.
