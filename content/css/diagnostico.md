Se você consegue arrastar a página inteira para os lados no celular, há algum elemento mais largo que a região disponível. Localize a origem antes de esconder a rolagem.

## Reproduza o problema

Abra uma janela estreita e experimente este caso isolado.

```html
<div class="linha">
  <div class="conteudo">
    <pre>uma_sequencia_de_codigo_extensa_que_precisa_continuar_na_mesma_linha()</pre>
  </div>
  <button type="button">Copiar</button>
</div>
```

```css
.linha {
  display: flex;
  gap: 1rem;
}
.conteudo {
  flex: 1;
}
```

O mínimo automático de um item flexível pode preservar a largura do texto sem quebras. No inspetor, aplique temporariamente `* { outline: 1px solid crimson; }`. Observe qual caixa ultrapassa o limite e desative as declarações uma por vez.

## Mantenha a rolagem onde ela é útil

```css
.conteudo {
  min-width: 0;
}
.conteudo pre {
  overflow-x: auto;
}
```

O primeiro ajuste permite que o item encolha. O segundo mantém toda a linha disponível dentro do bloco. Para um endereço longo em um parágrafo comum, prefira `overflow-wrap: anywhere`. Ocultar a área excedente na página inteira poderia cortar partes do conteúdo e controles de foco.

### Experimente e confira

Use o zoom em 200%. A página deve continuar cabendo, e a linha completa deve estar acessível ao rolar apenas o código. Se o botão ficar apertado, permita `flex-wrap: wrap` na linha e use `flex: 1 1 14rem` no conteúdo para sugerir quando quebrar.
