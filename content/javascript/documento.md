Quando a busca muda, você pode reconstruir a lista sem abrir outra página. O DOM representa o documento como objetos que seu programa pode localizar, criar e reorganizar.

## Monte elementos a partir de dados

Abra o índice do projeto de HTML. No arquivo `aulas.js`, selecione a lista e o aviso que já existem na página.

```js
const lista = document.querySelector("#aulas");
const aviso = document.querySelector("#aviso");

function mostrar(titulos) {
  const itens = titulos.map(titulo => {
    const item = document.createElement("li");
    item.textContent = titulo;
    return item;
  });

  lista.replaceChildren(...itens);
  aviso.textContent = `${itens.length} resultado(s)`;
}

mostrar(["Estrutura", "Grade", "Eventos"]);
```

O método `querySelector` recebe um seletor CSS e devolve o primeiro elemento encontrado ou `null`. Se aparecer um erro envolvendo um valor nulo, confira o identificador e o momento em que o script roda. O módulo do projeto executa após a análise do documento.

A função cria cada item fora da tela e substitui os filhos da lista em uma operação. A propriedade `textContent` mostra o título como texto, inclusive quando há sinais de marcação. Isso é especialmente útil para conteúdo vindo de uma busca ou de uma API.

### Experimente e confira

Passe uma lista vazia e apresente “Nenhuma aula encontrada”. Uma solução é `aviso.textContent = itens.length ? itens.length + " aula(s)" : "Nenhuma aula encontrada"`. Depois teste `mostrar(["<b>HTML</b>"])`. As marcas devem aparecer literalmente na tela.
