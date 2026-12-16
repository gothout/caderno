Quando dois elementos pertencem a contextos de empilhamento diferentes, a ordem dos ancestrais decide qual grupo fica à frente. Aumentar apenas o número do filho pode não surtir efeito.

## Escolha a referência

```css
.painel { position: relative; }
.fechar { position: absolute; inset-block-start: .5rem; inset-inline-end: .5rem; }
.sumario { position: sticky; top: 1rem; align-self: start; }
```

`static` mantém o fluxo comum. `relative` preserva o espaço e permite deslocar a caixa. `absolute` sai do fluxo e busca o bloco de referência, frequentemente um ancestral posicionado. `fixed` costuma usar o viewport, mas um ancestral com transform pode mudar essa referência. `sticky` depende da região de rolagem, de um limite como `top` e do espaço para se deslocar.

Inspecione os ancestrais para encontrar um contexto criado por `opacity` abaixo de um, transformações, `isolation: isolate` ou posicionamento com `z-index`. Compare os contextos irmãos antes de ajustar o filho.

## Posicionar perto de um controle

```css
@supports (anchor-name: --ajuda) {
  .gatilho { anchor-name: --ajuda; }
  .dica {
    position: absolute;
    position-anchor: --ajuda;
    position-area: block-end;
    position-try-fallbacks: flip-block;
  }
}
```

Uma âncora nomeada permite que a dica acompanhe o botão. O navegador pode tentar o outro lado quando faltar espaço. Confira o suporte e mantenha uma alternativa legível sem a regra. Se houver várias dicas, limite o escopo dos nomes para cada controle encontrar a âncora correta.

Para consultar também, veja [Anchor positioning](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Anchor_positioning).
