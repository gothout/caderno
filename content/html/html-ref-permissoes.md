Ofereça um campo de cidade ou CEP e um botão opcional para usar a localização. Explique a finalidade antes do pedido. Se o navegador recusar, deixe o formulário manual disponível.

## Um pedido iniciado pela pessoa

```html
<label>Cidade <input id="cidade" autocomplete="address-level2"></label>
<button id="local" type="button">Usar minha localização</button>
<p id="aviso" role="status"></p>
<script>
  const aviso = document.querySelector('#aviso')
  document.querySelector('#local').onclick = () => {
    if (!navigator.geolocation) {
      aviso.textContent = 'Digite a cidade para continuar.'
      return
    }
    aviso.textContent = 'Consultando a localização…'
    navigator.geolocation.getCurrentPosition(
      () => { aviso.textContent = 'Localização disponível para a busca.' },
      () => { aviso.textContent = 'Não consegui localizar. Digite a cidade.' },
      { timeout: 8000 }
    )
  }
</script>
```

Essa demonstração só informa o resultado. Não transmite nem guarda coordenadas. Para usar o recurso em uma página pública, sirva a aplicação por HTTPS. O acesso ainda depende das permissões e das políticas aplicáveis à página.

## O que verificar no navegador

Recursos declarativos para pedir acesso, como `geolocation` e as propostas de elementos para câmera e microfone, passam por mudanças. Verifique a compatibilidade antes de usá-los. Um pedido pode estar indisponível, pendente ou recusado. Não fique disparando novos pedidos a cada recusa.

Se a experiência depende de câmera ou microfone, sinalize quando o recurso está ativo e permita encerrar a captura. Ofereça alternativas adequadas, como escolher um arquivo. Em um documento incorporado, confira também as permissões concedidas pelo documento que o contém.
