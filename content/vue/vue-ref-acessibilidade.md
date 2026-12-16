Em uma aplicação de página única, o menu pode permanecer montado enquanto o conteúdo muda. Sem um destino claro, a pessoa precisa percorrer os mesmos controles a cada visita. Ofereça um link para pular a navegação e defina onde o foco deve ficar quando uma página nova aparece.

## Comece pela estrutura do documento

```html
<a href="#principal">Ir ao conteúdo</a>
<nav aria-label="Principal">
  <a href="/livros">Catálogo</a>
</nav>
<main id="principal" tabindex="-1">
  <h1>Catálogo</h1>
  <form role="search">
    <label for="termo">Título ou autor</label>
    <input id="termo" name="q" aria-describedby="ajuda">
    <p id="ajuda">Você pode digitar parte do nome.</p>
    <button>Pesquisar</button>
  </form>
</main>
```

O atributo `tabindex="-1"` permite mover o foco para a região por código sem criar uma parada extra na sequência normal. Em uma troca de página pelo roteador, aguarde a atualização do DOM e leve o foco para a nova região quando apropriado. Evite mover o foco a cada atualização dos resultados de busca.

## Faça uma leitura sem mouse

Percorra a tela com Tab e Shift+Tab. Confirme uma ordem lógica, indicação de foco visível e ativação dos controles. Use títulos em sequência para representar seções. Um placeholder desaparece durante a edição, por isso mantenha o rótulo.

Ao validar, associe uma orientação específica ao campo e indique o erro com texto. Para uma atualização curta sem mudança de foco, considere `role="status"`. Confira os [exemplos de formulários semânticos](https://vuejs.org/guide/best-practices/accessibility.html#semantic-forms) e teste com um leitor de tela.
