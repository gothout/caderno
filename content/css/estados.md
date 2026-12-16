Uma ação precisa ser reconhecível tanto com mouse quanto com teclado e toque. Dê atenção ao ponto de foco e mantenha os efeitos de movimento opcionais.

## Mostre onde está a interação

```css
button, input {
  font: inherit;
  min-height: 2.75rem;
  padding-inline: 0.8rem;
}
:where(a, button, input):focus-visible {
  outline: 3px solid currentColor;
  outline-offset: 4px;
}
button:disabled {
  cursor: not-allowed;
}
@media (hover: hover) {
  a:hover {
    text-decoration-thickness: 0.18em;
  }
}
```

Um contorno externo indica o controle em foco sem alterar o espaço entre os vizinhos. Verifique se sua cor contrasta com o fundo ao redor. Um botão claro sobre fundo claro pode exigir uma cor específica no contorno. A consulta de mídia restringe o efeito de passar o mouse a dispositivos compatíveis.

## Respeite a preferência de movimento

```css
@media (prefers-reduced-motion: no-preference) {
  button {
    transition: transform 120ms ease-out;
  }
  button:active {
    transform: translateY(1px);
  }
}
```

O botão funciona mesmo sem esse deslocamento. A regra acrescenta uma resposta discreta apenas quando o aparelho não indica preferência por movimento reduzido.

### Experimente e confira

Navegue usando Tab e observe o botão de busca sobre o papel claro. Se o contorno se perder, defina `button:focus-visible { outline-color: var(--acao); }` com a paleta da aula de cores. Confira o tema escuro e aumente o zoom para verificar se o foco cabe na tela.
