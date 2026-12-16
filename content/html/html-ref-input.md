Um CEP pode começar com zero. Quem digita um endereço não precisa aumentar o CEP com uma seta. Guarde o valor como texto e peça o teclado mais conveniente com `inputmode`.

```html
<label>CEP
  <input name="cep" type="text" inputmode="numeric"
         autocomplete="postal-code" pattern="[0-9]{8}" required>
</label>
<p>Digite os oito números, sem hífen.</p>
```

## Que tipo usar

| Tipo | Uso e detalhe importante |
| --- | --- |
| `text`, `search` | Texto em uma linha e termos de busca. Um navegador pode oferecer um botão de limpar em search. |
| `email`, `url`, `tel` | Endereços e telefone. Tel não impõe um formato internacional único. |
| `password` | Oculta a exibição. Use `autocomplete="current-password"` ou `new-password` conforme a finalidade. |
| `number`, `range` | Quantidade exata ou ajuste por controle deslizante. Defina `min`, `max` e `step`. |
| `date`, `time`, `datetime-local`, `month`, `week` | Datas e intervalos de calendário. A apresentação pode seguir o idioma do aparelho. |
| `checkbox`, `radio` | Opções independentes ou escolha exclusiva em um grupo com o mesmo nome. |
| `file` | Escolha de arquivo. `accept` orienta o seletor e `multiple` permite vários itens. |
| `color` | Cor selecionada com o controle disponível no aparelho. |
| `hidden` | Dado que participa do envio sem um campo visível. O cliente ainda pode alterá-lo. |
| `button`, `submit`, `reset`, `image` | Ação local, envio, restauração ou envio com coordenadas de clique na imagem. |

## Sugestões abertas

```html
<label>Assunto <input name="tema" list="temas"></label>
<datalist id="temas">
  <option value="Concorrência"></option>
  <option value="Interfaces"></option>
</datalist>
```

O `datalist` sugere e a pessoa ainda pode escrever outro valor. Se a escolha precisa vir de uma lista fechada, use `select` e confira o valor também no servidor. O `placeholder` desaparece ao digitar. Mantenha um rótulo permanente.
