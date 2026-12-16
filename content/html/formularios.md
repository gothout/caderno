Na sua estante, a busca deve continuar funcionando quando alguém copia o endereço e abre em outro navegador. Um formulário que envia os termos pela URL resolve essa parte antes de escrevermos JavaScript.

## Dê um nome a cada campo

```html
<form method="get" action="./index.html">
  <label for="busca">Buscar aula</label>
  <input id="busca" name="q" type="search">
  <fieldset>
    <legend>Nível</legend>
    <label><input type="radio" name="nivel" value="1" checked> Início</label>
    <label><input type="radio" name="nivel" value="2"> Prática</label>
  </fieldset>
  <button type="submit">Buscar</button>
</form>
```

O atributo `for` aponta para o `id` e conecta o rótulo ao campo. O `name` define a chave enviada. No grupo de opções, o mesmo nome permite uma seleção por vez. O par `fieldset` e `legend` oferece contexto ao conjunto.

Pesquise “Go básico”. O navegador codifica os caracteres e abre um endereço que termina em `?q=Go+b%C3%A1sico&nivel=1`. Até aqui, a página é estática. Ela ainda precisa de JavaScript ou de um servidor para aplicar o filtro.

## Escolha o método

Consultas de leitura podem usar `GET`. Para criar um registro, é comum enviar `POST` e processar os campos no corpo da requisição. Use HTTPS e valide os dados no servidor. Em aplicações com sessão, mantenha as proteções contra envio indevido de formulários habilitadas.

### Experimente e confira

Inclua a opção “Só concluídas” e compare a URL antes e depois de marcá-la. Use `<label><input name="feitas" type="checkbox" value="sim"> Só concluídas</label>`. Ao marcar, a URL recebe `feitas=sim`. Quando desmarcada, a caixa fica ausente dos dados enviados.
