O topo da estante precisa manter a marca de um lado e o link das aulas do outro. Em uma tela estreita, os dois devem poder ocupar linhas diferentes. O Flexbox organiza os filhos diretos de um contêiner ao longo de um eixo principal.

## Alinhe elementos em uma direção

```css
.topo {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
}
```

A orientação inicial acompanha a linha do texto. Em português, normalmente é horizontal. A propriedade `justify-content` distribui a sobra nesse eixo. Já `align-items` cuida do alinhamento transversal. A quebra de linha é permitida por `flex-wrap` e o intervalo mínimo vem de `gap`.

## Dê a sobra ao campo de busca

```css
#filtros {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}
#filtros label {
  flex-basis: 100%;
}
#termo {
  flex: 1 1 14rem;
  min-width: 0;
}
```

O rótulo toma uma linha inteira. O campo começa com uma base de 14 unidades, pode crescer e pode encolher. O mínimo zero permite que ele ceda espaço mesmo quando o navegador calcula um tamanho intrínseco maior. O botão mantém o tamanho necessário para o texto.

### Experimente e confira

Empilhe a marca e o link, alinhados à esquerda. Adicione `flex-direction: column` e `align-items: flex-start` ao topo. Agora o eixo principal é vertical e o alinhamento transversal trabalha na horizontal. Volte à versão anterior para o projeto final.
