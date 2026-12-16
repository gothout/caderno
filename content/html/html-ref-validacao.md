O navegador verifica várias restrições de um campo. Comparar duas entradas exige uma regra da aplicação. Vamos combinar as duas coisas.

```html
<form id="conta">
  <label>E-mail <input id="email" name="email" type="email" required></label>
  <label>Confirme <input id="confirmar" type="email" required></label>
  <button>Criar conta</button>
</form>
<script>
  const conta = document.querySelector('#conta')
  const principal = document.querySelector('#email')
  const copia = document.querySelector('#confirmar')
  conta.addEventListener('input', () => {
    const diferente = copia.value && copia.value !== principal.value
    copia.setCustomValidity(diferente ? 'Os endereços precisam coincidir.' : '')
  })
</script>
```

## Limpe a mensagem antiga

Qualquer mensagem não vazia passada a `setCustomValidity` mantém o campo inválido. Quando os valores coincidirem, passe uma string vazia. O navegador volta a aplicar o restante das restrições.

| Propriedade de `validity` | Causa comum |
| --- | --- |
| `valueMissing` | Campo obrigatório sem valor. |
| `typeMismatch` e `patternMismatch` | Formato incompatível com o tipo ou com o padrão do campo. |
| `tooShort` e `tooLong` | Comprimento fora dos limites ao editar. |
| `rangeUnderflow` e `rangeOverflow` | Número ou data fora do intervalo. |
| `stepMismatch` | Valor fora dos incrementos definidos. |
| `badInput` | A entrada não pôde ser convertida. |
| `customError` | A regra da aplicação deixou uma mensagem ativa. |

`checkValidity()` consulta o resultado. `reportValidity()` pede também a apresentação dos avisos. Para simular o clique em enviar, use `requestSubmit()`. A chamada direta a `submit()` pula a validação interativa e o evento de envio. Valide novamente no servidor e preserve os valores que a pessoa precisa corrigir.
