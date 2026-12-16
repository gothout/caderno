O tipo de interação muda a escolha do elemento. Uma explicação curta pode abrir dentro da página. Uma confirmação que exige decisão pode ocupar o foco. Uma lista de comandos pode aparecer perto de um botão.

## Revelar uma resposta

```html
<details name="duvidas">
  <summary>O que é um handler?</summary>
  <p>É a função que atende uma requisição.</p>
</details>
<details name="duvidas">
  <summary>O que é uma rota?</summary>
  <p>Ela associa um método e um caminho a uma ação.</p>
</details>
```

`summary` dá nome ao controle e deve vir primeiro. O atributo booleano `open` indica se a resposta está visível. Em navegadores compatíveis, o mesmo `name` agrupa as perguntas para deixar apenas uma aberta.

## Pedir uma decisão

```html
<button id="abrir">Rever meta</button>
<dialog id="meta" aria-labelledby="titulo">
  <h2 id="titulo">Mudar para 30 minutos?</h2>
  <form method="dialog">
    <button value="cancelar" autofocus>Cancelar</button>
    <button value="aceitar">Confirmar</button>
  </form>
</dialog>
<script>
  const janela = document.querySelector('#meta')
  document.querySelector('#abrir').onclick = () => janela.showModal()
  janela.onclose = () => console.log(janela.returnValue)
</script>
```

`showModal()` torna o restante da página inerte. Com `show()`, a janela é não modal. Para aplicar a alteração, confira o resultado ao fechar e trate também o cancelamento pelo teclado. Ao reabrir, limpe o resultado anterior se a sua lógica depender dele.

## Oferecer uma ajuda rápida

```html
<button popovertarget="dica">Como salvar?</button>
<p popover id="dica">Pressione Ctrl e S no editor.</p>
```

Um popover automático pode fechar com Escape ou um clique fora. O restante da página continua disponível. Escolha um título acessível quando o conteúdo formar uma região e teste a sequência inteira com Tab.
