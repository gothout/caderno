Ao colocar cada item de uma lista em uma linha, deixar a vírgula no último item facilita inserir outro sem alterar a linha anterior. A gramática permite isso em vários lugares. Uma segunda vírgula em um array tem outro efeito.

```js
const simples = ["HTML", "CSS",];
const esparsa = ["HTML", "CSS",,];
console.log(simples.length, esparsa.length, 2 in esparsa);

const [primeiro, ...demais] = simples;
const ficha = {
  primeiro,
  restantes: demais,
};
const { restantes, } = ficha;
console.log(restantes);
```

Os comprimentos são dois e três. Na terceira posição de `esparsa`, não existe uma propriedade própria. A vírgula adicional criou uma posição vazia. Em uma desestruturação, uma posição pulada permite ignorar um item, como em `const [, segundo] = simples`.

## Onde a vírgula final é aceita

| Contexto | Regra |
| --- | --- |
| Arrays e objetos literais | Uma vírgula final é permitida. Em arrays, vírgulas adicionais podem criar posições ausentes. |
| Parâmetros e chamadas | `function ler(item,) {}` e `ler("Go",)` são válidos. Uma lista sem itens não aceita uma vírgula solta. |
| Rest | O parâmetro ou elemento rest precisa ser o último e não admite uma vírgula depois dele. |
| Spread | A expansão em uma chamada ou em um literal pode vir antes de outros itens. Em `[...simples, "Vue"]`, o array original é preservado. |
| Imports e exports nomeados | Os nomes entre chaves aceitam a vírgula final. Em `import()`, isso depende do suporte à opção adicional do ambiente. |
| JSON | Uma vírgula antes da chave ou do colchete final torna o documento inválido. |

A vírgula em um quantificador como `a{2,}` também tem significado próprio. Ela indica pelo menos duas ocorrências, sem definir um limite máximo.
