Comece a navegar pela página com Tab antes de tocar no mouse. Se a indicação some sobre um botão, a interface pode estar removendo o contorno padrão sem colocar outra coisa no lugar.

```css
:where(a, button, input, select, textarea):focus-visible {
  outline: 3px solid currentColor;
  outline-offset: 4px;
}
input { accent-color: #2454a5; caret-color: currentColor; }
textarea { resize: vertical; }
button:disabled { cursor: not-allowed; }
```

`outline` é desenhado por fora da borda sem empurrar os vizinhos. Verifique se o contêiner recorta esse espaço. `accent-color` personaliza partes de controles nativos. Remover a aparência com `appearance: none` exige reconstruir visualmente estados como seleção, foco e indisponibilidade.

## O que o CSS não desativa

O cursor comunica uma intenção. Para impedir o envio por um controle desativado, use o comportamento do HTML. `pointer-events: none` muda o destino do ponteiro e ainda pode deixar o controle alcançável pelo teclado. `user-select: none` dificulta copiar o texto. Reserve isso a detalhes da interface e deixe o corpo da aula selecionável.

## Interfaces sobre uma cena

Em uma sessão compatível de realidade estendida, `:xr-overlay` permite adaptar a raiz de uma sobreposição DOM. Mantenha controles legíveis sobre fundos variáveis. A sessão e o acesso ao dispositivo dependem do suporte a WebXR e da interação do usuário. Estilizar a pseudo-classe não inicia uma sessão.

Para consultar também, veja [WebXR DOM overlays](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/WebXR_DOM_overlays).
