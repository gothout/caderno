Para reproduzir o problema, crie um formulário de inscrição. Antes de escrever o servidor, veja o que de fato sairia do navegador.

```html
<form id="inscricao" action="/inscricoes" method="post">
  <fieldset>
    <legend>Escolha uma trilha</legend>
    <label for="trilha">Linguagem</label>
    <select id="trilha" name="linguagem">
      <optgroup label="Fundamentos">
        <option value="go">Go</option>
        <option value="js">JavaScript</option>
      </optgroup>
    </select>
    <label>Objetivo <textarea name="objetivo" rows="3"></textarea></label>
  </fieldset>
  <button type="submit" name="acao" value="enviar">Confirmar</button>
</form>
<button type="reset" form="inscricao">Restaurar valores iniciais</button>
```

## Do controle ao par de dados

O `id` liga o controle ao `label`. O servidor recebe o nome indicado por `name` e o valor escolhido. Um campo sem nome ou com `disabled` fica fora do envio normal. Um checkbox desmarcado também. Um campo de texto `readonly` participa do envio. O botão que iniciou a submissão pode enviar seu próprio par.

```js
const form = document.querySelector('#inscricao')
form.addEventListener('submit', evento => {
  evento.preventDefault()
  console.table([...new FormData(form, evento.submitter)])
})
```

Em `select multiple`, várias entradas podem compartilhar o mesmo nome. Recupere todas com `getAll`. Em seletores personalizáveis, `selectedcontent` permite mostrar o conteúdo da opção escolhida no botão em ambientes compatíveis.

## Método e destino

Use `get` para uma consulta que pode ir na URL, como uma busca. Use `post` para enviar dados no corpo de uma ação. Se o envio inclui um arquivo, escolha `enctype="multipart/form-data"`. Um botão pode sobrescrever destino, método e codificação com `formaction`, `formmethod` e `formenctype`.

O botão de restauração retorna aos valores iniciais. Para uma ação puramente local, como abrir uma ajuda, explicite `type="button"`.
