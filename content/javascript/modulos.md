O filtro do catálogo pode funcionar em uma página, em um teste ou em um componente Vue. Para reutilizá-lo, mantenha a regra de pesquisa em um arquivo que recebe dados e devolve dados.

## Exporte uma função

Crie `busca.mjs` ao lado do índice. A extensão identifica um módulo também no Node.js.

```js
function normalizar(texto) {
  return texto.trim().toLocaleLowerCase("pt-BR")
    .normalize("NFD").replace(/\p{M}/gu, "");
}

export function filtrar(aulas, termo = "") {
  const consulta = normalizar(termo);
  return aulas.filter(aula => normalizar(aula.titulo).includes(consulta));
}
```

A normalização decompõe letras e marcas combinantes. A expressão regular remove essas marcas para que “funcoes” encontre “Funções”. É uma escolha para buscas em português. Preserve o texto original para exibi-lo ao leitor.

## Importe no arquivo da página

```js
import { filtrar } from "./busca.mjs";

const catalogo = [{ titulo: "Funções" }, { titulo: "Eventos" }];
console.log(filtrar(catalogo, " FUNCOES "));
```

A importação nomeada corresponde ao nome exportado. A função auxiliar fica privada no módulo. O caminho começa em `./` porque aponta para um arquivo na mesma pasta do script. Sirva o projeto por HTTP com o tipo de conteúdo JavaScript adequado para a extensão.

### Experimente e confira

Renomeie a função apenas dentro do arquivo que a consome. Substitua a importação por `import { filtrar as buscar } from "./busca.mjs"` e chame `buscar(catalogo, "eventos")`. O arquivo de origem continua exportando o nome anterior. A lista deve trazer só a aula de eventos.
