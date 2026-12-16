A resposta do servidor chegou. O navegador ainda precisa transformar dados em uma página. Há três formas comuns de dividir essa tarefa entre Go e a interface.

## HTML pronto no servidor

Uma **view** descreve a apresentação. Um **template** é um arquivo com espaços para valores. O servidor combina o template com os dados do livro e envia HTML. O navegador já recebe a estrutura do texto, por exemplo, `<h1>Marés</h1>`.

Essa opção funciona bem para uma página simples. Você pode adicionar JavaScript apenas onde precisar de interatividade. Veja [views](views.md) e [templates](templates.md).

## Uma API e uma tela independente

O handler da aula anterior devolveu JSON. Uma interface pode usar a função `fetch` do navegador para buscar esses dados. Abra uma página do mesmo servidor que contenha `<h1 id="titulo">Carregando…</h1>` e pense no que cada linha faz.

```js
async function abrirLivro(id) {
  const titulo = document.querySelector('#titulo')
  try {
    const resposta = await fetch('/api/livros/' + id)
    if (!resposta.ok) throw new Error('Falha na consulta')
    const livro = await resposta.json()
    titulo.textContent = livro.titulo
  } catch {
    titulo.textContent = 'Não foi possível abrir o livro.'
  }
}

abrirLivro(42)
```

`await` espera o resultado da operação assíncrona. `resposta.ok` informa se o servidor respondeu com sucesso. `textContent` escreve o título como texto. Um componente Vue pode fazer a mesma consulta e guardar o resultado em um estado reativo. Quando o estado muda, o Vue atualiza a tela.

## Páginas ligadas pelo Inertia

O **Inertia** conecta as rotas do servidor a componentes de página no navegador. Uma rota web escolhe uma página e envia as propriedades, chamadas de **props**, que o componente vai receber. Na primeira visita, o servidor entrega o documento inicial. Nas navegações seguintes pelo Inertia, o navegador troca os dados e o componente sem recarregar a página inteira.

Compare o final de um handler de página com `web.JSON(livro)`. O trecho usa o pacote `inertia` e pressupõe um componente `Livros/Mostrar` já registrado no front-end.

```go
return inertia.Render("Livros/Mostrar", inertia.Props{
    "livro": livro,
})
```

O projeto inicial dessa versão da documentação usa React com TypeScript. Você também pode usar Vue com o adaptador do Inertia. Para aprender a base, siga [HTML](../html/primeira-pagina.md), CSS e JavaScript antes da trilha de Vue.

## O que observar no navegador

Abra as ferramentas de desenvolvimento, entre em Rede e atualize a página. Selecione o primeiro documento e examine a resposta. Navegue por um link interno e compare. Um documento HTML, uma resposta de API e uma navegação Inertia entregam formatos diferentes.

Se o servidor já enviou o título correto mas o componente mostra um campo vazio, confira se o nome da propriedade é `titulo` ou `title`. Essa verificação simples separa um problema de consulta de um problema de apresentação.
