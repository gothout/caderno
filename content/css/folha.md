Abra a estante criada no projeto de HTML. Os links já funcionam, mas o tamanho do texto e a distribuição do espaço dependem das escolhas do navegador. Uma folha de estilos permite definir essas escolhas em um só lugar.

## Escreva uma regra

Crie `estilo.css` ao lado de `index.html`. Confira se o `head` contém `<link rel="stylesheet" href="./estilo.css">`. Comece com três regras independentes.

```css
body {
  font-family: system-ui, sans-serif;
  line-height: 1.6;
  color: #1e3347;
}
h1 {
  font-size: 2rem;
}
.grade {
  list-style: none;
  padding: 0;
}
```

O seletor antes das chaves identifica os elementos afetados. Um ponto seleciona uma classe. Dentro das chaves, cada declaração liga uma propriedade a um valor. O navegador ignora declarações que não consegue interpretar e continua com as demais.

A fonte do sistema acompanha o aparelho. A altura de linha sem unidade é multiplicada pelo tamanho de texto de cada elemento. O título usa duas vezes o tamanho de fonte da raiz da página.

## Inspecione antes de adivinhar

Selecione o título com a ferramenta de inspeção. Na aba de estilos, desmarque a regra do tamanho. Você pode testar mudanças ali e depois levar as que funcionaram ao arquivo.

### Experimente e confira

Mude a cor só dos títulos das aulas. Use `.grade h3 { color: #175e56; }`. O espaço entre os seletores exige que o título esteja dentro de um elemento da classe indicada. Compare com o título principal, que deve manter a cor original.
