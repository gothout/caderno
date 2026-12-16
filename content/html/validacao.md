O aluno quer definir uma meta de estudo entre cinco e noventa minutos. Indique o intervalo antes que ele comece a digitar e use os mecanismos nativos do navegador para detectar os erros mais comuns.

## Expresse as regras no formulário

```html
<form method="get">
  <label for="tempo">Meta em minutos</label>
  <p id="ajuda">De 5 a 90, em intervalos de 5 minutos.</p>
  <input id="tempo" name="tempo" type="number"
         min="5" max="90" step="5" required
         aria-describedby="ajuda">
  <button type="submit">Conferir meta</button>
</form>
```

O campo obrigatório recusa a ausência de valor. O mínimo e o máximo incluem os limites. O passo é calculado a partir do mínimo neste exemplo. O navegador pode deixar você digitar 12 e só mostrar a mensagem ao tentar enviar.

O atributo `aria-describedby` associa o campo à instrução complementar. Mantenha o rótulo visível mesmo quando já houver texto digitado. Um exemplo no `placeholder` desaparece ao preencher o campo e pode deixar o usuário sem referência.

## Entenda os limites

Abra o inspetor e altere temporariamente o máximo para 200. Agora o navegador aceita outro intervalo. Essa experiência mostra por que o servidor precisa repetir a validação. Para um CEP com zero inicial, prefira texto com `inputmode="numeric"` e uma regra de formato adequada. Um CEP identifica uma localização e precisa preservar os dígitos iniciais.

### Experimente e confira

Preveja o que acontece ao enviar o campo vazio, 0, 7, 25 e 95. Em seguida, teste cada caso. Só 25 satisfaz todas as regras. O campo vazio falha por obrigatoriedade, 0 fica abaixo do mínimo, 7 quebra o passo e 95 ultrapassa o máximo.
