Um sumário pode acompanhar a leitura até o fim de um capítulo. Um selo pode ocupar o canto de uma capa. Antes de escolher a posição, decida se o elemento deve continuar reservando espaço.

## Mantenha a navegação por perto

```css
.topo {
  position: sticky;
  top: 0;
  z-index: 2;
  background: var(--papel, white);
}
#catalogo {
  scroll-margin-top: 6rem;
}
```

Um elemento aderente participa do fluxo normal e passa a respeitar o limite superior quando a rolagem o alcança. Ele também fica limitado pelo bloco que o contém. O fundo impede que o texto rolado se misture ao cabeçalho. A margem de rolagem afasta o título da área coberta quando você abre o fragmento.

## Fixe uma referência local

```css
.capa {
  position: relative;
}
.selo {
  position: absolute;
  inset-block-start: 0.75rem;
  inset-inline-end: 0.75rem;
}
```

Coloque o selo dentro da capa. O contêiner posicionado fornece uma referência para o filho absoluto, que deixa de reservar espaço no fluxo. Escolha uma área que permaneça livre quando a fonte aumentar. O valor de `z-index` é comparado dentro do contexto de empilhamento, por isso números enormes não resolvem toda sobreposição.

### Experimente e confira

Se o cabeçalho parar de acompanhar a página, examine os ancestrais no inspetor. Um ancestral com `overflow: auto` pode ter virado a referência de rolagem. Desative essa regra temporariamente e confirme a diferença em uma página comprida. Remova-a apenas se o contêiner não precisar de rolagem própria.
